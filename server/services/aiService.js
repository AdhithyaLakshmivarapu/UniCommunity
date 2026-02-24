const config = require('../config');
const { Post, Answer } = require('../models');
const AppError = require('../utils/AppError');

// ---------------------------------------------------------------------------
// HTML / tag stripper – zero dependencies
// ---------------------------------------------------------------------------
const stripHtml = (str) => str.replace(/<[^>]*>/g, '').trim();

// ---------------------------------------------------------------------------
// Truncate text to safe token budget
// ---------------------------------------------------------------------------
const truncate = (text, maxChars) =>
  text.length > maxChars ? text.slice(0, maxChars) : text;

// ---------------------------------------------------------------------------
// Gemini HTTP helpers (native fetch – Node 18+)
// ---------------------------------------------------------------------------

/**
 * Generate an embedding vector for the given text.
 * Returns Number[] or null on failure.
 */
const generateEmbedding = async (text) => {
  if (!config.geminiApiKey) {
    console.warn('[AI] GEMINI_API_KEY not set – skipping embedding');
    return null;
  }

  const sanitized = truncate(stripHtml(text), config.summaryMaxInputChars);
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${config.geminiEmbeddingModel}:embedContent?key=${config.geminiApiKey}`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(
      () => controller.abort(),
      config.aiRequestTimeoutMs
    );

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: `models/${config.geminiEmbeddingModel}`,
        content: { parts: [{ text: sanitized }] },
      }),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!res.ok) {
      const body = await res.text();
      console.error('[AI] Embedding API error:', res.status, body);
      if (res.status === 429) {
        console.warn('[AI] Rate limit hit for embedding API – will retry later');
      }
      return null;
    }

    const data = await res.json();
    const values = data?.embedding?.values;

    if (!Array.isArray(values) || values.length !== config.embeddingDimension) {
      console.error(
        '[AI] Unexpected embedding dimension:',
        values?.length,
        'expected:',
        config.embeddingDimension
      );
      return null;
    }

    // Validate all entries are numbers
    if (values.some((v) => typeof v !== 'number' || Number.isNaN(v))) {
      console.error('[AI] Embedding contains non-numeric values');
      return null;
    }

    return values;
  } catch (err) {
    console.error('[AI] Embedding generation failed:', err.message);
    return null;
  }
};

/**
 * Generate a summary using Gemini generative model.
 * Returns string or null on failure.
 */
const generateSummary = async (promptText) => {
  if (!config.geminiApiKey) {
    console.warn('[AI] GEMINI_API_KEY not set – skipping summary');
    return null;
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${config.geminiModel}:generateContent?key=${config.geminiApiKey}`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(
      () => controller.abort(),
      config.aiRequestTimeoutMs
    );

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: promptText }] }],
        generationConfig: {
          maxOutputTokens: 512,
          temperature: 0.3,
        },
      }),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!res.ok) {
      const body = await res.text();
      console.error('[AI] Summary API error:', res.status, body);
      if (res.status === 429) {
        console.warn('[AI] Rate limit hit for summary API');
      }
      return null;
    }

    const data = await res.json();
    const text =
      data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
    return text;
  } catch (err) {
    console.error('[AI] Summary generation failed:', err.message);
    return null;
  }
};

// ---------------------------------------------------------------------------
// Cosine similarity – pure JS, no external library
// ---------------------------------------------------------------------------

/**
 * Compute cosine similarity between two numeric arrays.
 * Returns a value in [-1, 1] or null if inputs are invalid.
 */
const cosineSimilarity = (a, b) => {
  if (!Array.isArray(a) || !Array.isArray(b)) return null;
  if (a.length !== b.length || a.length === 0) return null;

  let dot = 0;
  let magA = 0;
  let magB = 0;

  for (let i = 0; i < a.length; i++) {
    if (typeof a[i] !== 'number' || typeof b[i] !== 'number') return null;
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }

  const denom = Math.sqrt(magA) * Math.sqrt(magB);
  if (denom === 0) return 0;
  return dot / denom;
};

// ---------------------------------------------------------------------------
// Public service methods
// ---------------------------------------------------------------------------

/**
 * Generate embedding for a post and store it.
 * Non-blocking: caller should fire-and-forget.
 * Does NOT throw – logs errors internally.
 */
const embedPost = async (postId) => {
  try {
    const post = await Post.findById(postId).select('title content');
    if (!post) return;

    const text = `${stripHtml(post.title)} ${stripHtml(post.content)}`;
    const embedding = await generateEmbedding(text);
    if (!embedding) return;

    await Post.findByIdAndUpdate(postId, { embedding });
  } catch (err) {
    console.error('[AI] embedPost failed for', postId, err.message);
  }
};

/**
 * Find similar posts within the same forum.
 * Returns top-K sorted by descending similarity.
 */
const findSimilarPosts = async ({ title, content, forumId }) => {
  if (!title || !content) {
    throw new AppError('Title and content are required', 400, 'MISSING_FIELDS');
  }
  if (!forumId) {
    throw new AppError('forumId is required', 400, 'MISSING_FIELDS');
  }

  const queryText = `${stripHtml(title)} ${stripHtml(content)}`;
  const queryEmbedding = await generateEmbedding(queryText);

  if (!queryEmbedding) {
    throw new AppError(
      'AI service temporarily unavailable',
      503,
      'AI_UNAVAILABLE'
    );
  }

  // Fetch posts with embeddings in the same forum (paginated fetch)
  const posts = await Post.find({
    forumId,
    status: config.contentStatus.ACTIVE,
    embedding: { $ne: null },
  })
    .select('+embedding title content authorId createdAt')
    .limit(config.similarityMaxPosts)
    .sort({ createdAt: -1 })
    .lean();

  const scored = [];
  for (const post of posts) {
    const sim = cosineSimilarity(queryEmbedding, post.embedding);
    if (sim !== null && sim >= config.similarityThreshold) {
      scored.push({
        _id: post._id,
        title: post.title,
        similarity: Math.round(sim * 10000) / 10000,
        createdAt: post.createdAt,
      });
    }
  }

  // Sort descending by similarity, take top K
  scored.sort((a, b) => b.similarity - a.similarity);
  return scored.slice(0, config.similarityTopK);
};

/**
 * Summarize a post's thread using Gemini.
 * Stores result on the Post document.
 */
const summarizePost = async (postId) => {
  const post = await Post.findById(postId).select(
    'title content aiSummary aiSummaryGeneratedAt aiSummaryLocked status'
  );
  if (!post) {
    throw new AppError('Post not found', 404, 'POST_NOT_FOUND');
  }
  if (post.status === config.contentStatus.SOFT_DELETED) {
    throw new AppError('Cannot summarize a deleted post', 400, 'POST_DELETED');
  }
  if (post.aiSummaryLocked) {
    throw new AppError(
      'Summary is locked and cannot be regenerated',
      400,
      'SUMMARY_LOCKED'
    );
  }

  // Fetch active answers
  const answers = await Answer.find({
    postId,
    status: config.contentStatus.ACTIVE,
  })
    .select('content isVerified upvoteCount')
    .sort({ isVerified: -1, upvoteCount: -1, createdAt: 1 })
    .lean();

  if (answers.length < config.summaryMinAnswers) {
    throw new AppError(
      `At least ${config.summaryMinAnswers} answers required for summary`,
      400,
      'INSUFFICIENT_ANSWERS'
    );
  }

  // Build prompt – prioritize verified answer content
  const verifiedSection = answers
    .filter((a) => a.isVerified)
    .map((a) => `[VERIFIED] ${stripHtml(a.content)}`)
    .join('\n');

  const otherSection = answers
    .filter((a) => !a.isVerified)
    .map((a) => stripHtml(a.content))
    .join('\n');

  const rawPrompt = [
    'Summarize the following academic discussion thread concisely.',
    'Focus on the key question and the most helpful answers.',
    'Do not include personal opinions or user names.',
    '',
    `QUESTION: ${stripHtml(post.title)}`,
    stripHtml(post.content),
    '',
    'ANSWERS:',
    verifiedSection,
    otherSection,
  ].join('\n');

  const promptText = truncate(rawPrompt, config.summaryMaxInputChars);
  const summary = await generateSummary(promptText);

  if (!summary) {
    throw new AppError(
      'AI service temporarily unavailable',
      503,
      'AI_UNAVAILABLE'
    );
  }

  // Store without overwriting if the generation itself was null (already guarded)
  post.aiSummary = summary;
  post.aiSummaryGeneratedAt = new Date();
  await post.save();

  return {
    aiSummary: post.aiSummary,
    aiSummaryGeneratedAt: post.aiSummaryGeneratedAt,
  };
};

/**
 * Semantic (AI-powered) search across all posts.
 * Generates an embedding for the query, then finds similar posts.
 * Returns results sorted by relevance.
 */
const semanticSearch = async (queryText, { forumId, limit = 10 } = {}) => {
  if (!queryText || !queryText.trim()) {
    throw new AppError('Search query is required', 400, 'MISSING_QUERY');
  }

  const sanitized = stripHtml(queryText.trim());
  const queryEmbedding = await generateEmbedding(sanitized);

  if (!queryEmbedding) {
    throw new AppError(
      'AI search temporarily unavailable',
      503,
      'AI_UNAVAILABLE'
    );
  }

  // Build filter
  const filter = {
    status: config.contentStatus.ACTIVE,
    embedding: { $ne: null },
  };
  if (forumId) filter.forumId = forumId;

  const posts = await Post.find(filter)
    .select('+embedding title content authorId forumId answerCount aiSummary createdAt')
    .populate('authorId', 'name role')
    .populate('forumId', 'name')
    .limit(config.similarityMaxPosts)
    .sort({ createdAt: -1 })
    .lean();

  const scored = [];
  // Use a lower threshold for search (0.5) to return more results
  const searchThreshold = 0.5;
  for (const post of posts) {
    const sim = cosineSimilarity(queryEmbedding, post.embedding);
    if (sim !== null && sim >= searchThreshold) {
      // Remove embedding from response
      const { embedding, ...rest } = post;
      scored.push({
        ...rest,
        similarity: Math.round(sim * 10000) / 10000,
      });
    }
  }

  scored.sort((a, b) => b.similarity - a.similarity);
  return scored.slice(0, limit);
};

module.exports = {
  embedPost,
  findSimilarPosts,
  summarizePost,
  semanticSearch,
  // Exported for unit testing
  cosineSimilarity,
  generateEmbedding,
  stripHtml,
};
