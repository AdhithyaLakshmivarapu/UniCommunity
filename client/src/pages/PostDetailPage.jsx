import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { postApi, answerApi, aiApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import AnswerCard from '../components/AnswerCard';
import RoleBadge from '../components/RoleBadge';
import ReportModal from '../components/ReportModal';
import ConfirmModal from '../components/ConfirmModal';
import LoadingState from '../components/LoadingState';
import ErrorState from '../components/ErrorState';
import EmptyState from '../components/EmptyState';

export default function PostDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [answerContent, setAnswerContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [summarizing, setSummarizing] = useState(false);
  const [summaryError, setSummaryError] = useState('');
  const [showReport, setShowReport] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [replyTo, setReplyTo] = useState(null);
  const [replyContent, setReplyContent] = useState('');
  const [replySubmitting, setReplySubmitting] = useState(false);

  const fetchData = useCallback(() => {
    setLoading(true);
    setError(null);
    postApi
      .getById(id)
      .then((res) => setData(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSubmitAnswer = async (e) => {
    e.preventDefault();
    if (!answerContent.trim()) return;
    setSubmitting(true);
    try {
      await answerApi.create({ postId: id, content: answerContent });
      setAnswerContent('');
      fetchData();
    } catch {
      // error handled
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitReply = async (e) => {
    e.preventDefault();
    if (!replyContent.trim() || !replyTo) return;
    setReplySubmitting(true);
    try {
      await answerApi.create({ postId: id, content: replyContent, parentId: replyTo });
      setReplyContent('');
      setReplyTo(null);
      fetchData();
    } catch {
      // error handled
    } finally {
      setReplySubmitting(false);
    }
  };

  const handleDeletePost = async () => {
    try {
      await postApi.softDelete(id);
      navigate('/');
    } catch {
      // handled
    }
    setShowDeleteConfirm(false);
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={fetchData} />;
  if (!data) return <EmptyState title="Post not found" description="This post may have been deleted." />;

  const { post, answers, communityPickId, verifiedAnswer } = data;
  const isAuthor = user && post.authorId?._id === user._id;

  // Build threaded tree: top-level answers + nested replies
  const topLevel = [];
  const childrenMap = {};
  answers.forEach((a) => {
    const pid = a.parentId ? (typeof a.parentId === 'object' ? a.parentId._id || a.parentId : a.parentId) : null;
    if (!pid) {
      topLevel.push(a);
    } else {
      if (!childrenMap[pid]) childrenMap[pid] = [];
      childrenMap[pid].push(a);
    }
  });

  // Order: verified first, then rest
  const orderedTopLevel = [];
  if (verifiedAnswer && !verifiedAnswer.parentId) orderedTopLevel.push(verifiedAnswer);
  topLevel.forEach((a) => {
    if (!verifiedAnswer || a._id !== verifiedAnswer._id) {
      orderedTopLevel.push(a);
    }
  });

  // Recursive render helper
  const renderAnswerTree = (answer, depth = 0) => {
    const replies = childrenMap[answer._id] || [];
    return (
      <AnswerCard
        key={answer._id}
        answer={answer}
        isCommunityPick={communityPickId === answer._id}
        onUpdate={fetchData}
        onReply={(parentId) => { setReplyTo(parentId); setReplyContent(''); }}
        depth={depth}
      >
        {/* Inline reply form */}
        {replyTo === answer._id && user && (
          <form onSubmit={handleSubmitReply} className="ml-4 sm:ml-6 mb-3">
            <textarea
              placeholder={`Reply to ${answer.authorId?.name || 'this answer'}...`}
              value={replyContent}
              onChange={(e) => setReplyContent(e.target.value)}
              required
              minLength={10}
              rows={2}
              className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 resize-none transition-all"
              autoFocus
            />
            <div className="flex items-center gap-2 mt-2">
              <motion.button
                whileTap={{ scale: 0.97 }}
                type="submit"
                disabled={replySubmitting || replyContent.trim().length < 10}
                className="px-4 py-1.5 bg-gradient-to-r from-indigo-500 to-violet-500 text-white text-xs rounded-lg font-semibold disabled:opacity-50 shadow-md"
              >
                {replySubmitting ? 'Posting...' : 'Post Reply'}
              </motion.button>
              <button
                type="button"
                onClick={() => { setReplyTo(null); setReplyContent(''); }}
                className="px-3 py-1.5 text-xs text-gray-500 hover:text-gray-700"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
        {replies.map((r) => renderAnswerTree(r, depth + 1))}
      </AnswerCard>
    );
  };

  const totalAnswerCount = answers.length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <button onClick={() => navigate(-1)} className="text-xs text-indigo-400 mb-4 hover:text-indigo-600 transition-colors font-medium">
        &larr; Back
      </button>

      {/* Question Card */}
      <div className="glass-strong rounded-2xl p-5 mb-5 relative overflow-hidden">
        {/* Top gradient accent */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-purple-500 rounded-t-2xl" />

        <div className="flex items-start justify-between mt-1">
          <h1 className="text-lg font-extrabold text-gray-900 leading-snug tracking-tight">
            {post.title}
          </h1>
          <div className="flex items-center gap-2 ml-3 shrink-0">
            {!isAuthor && user && (
              <button
                onClick={() => setShowReport({ type: 'post', id: post._id })}
                className="text-xs text-gray-300 hover:text-rose-400 transition-colors"
                title="Report post"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9" />
                </svg>
              </button>
            )}
            {isAuthor && (
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="text-xs text-rose-400 hover:text-rose-500 transition-colors font-medium"
              >
                Delete
              </button>
            )}
          </div>
        </div>
        <p className="text-sm text-gray-600 mt-3 leading-relaxed">{post.content}</p>
        <div className="flex items-center gap-2 mt-4 pt-3 border-t border-gray-100/50 text-xs text-gray-400">
          <Link to={`/users/${post.authorId?._id}`} className="hover:text-indigo-500 transition-colors flex items-center gap-1.5">
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-400 to-violet-400 flex items-center justify-center text-[10px] font-bold text-white shadow-sm">
              {post.authorId?.name?.charAt(0)?.toUpperCase() || '?'}
            </div>
            <span className="font-medium text-gray-500">{post.authorId?.name}</span>
            {post.authorId?.role && <RoleBadge role={post.authorId.role} />}
          </Link>
          <span className="text-indigo-200">·</span>
          <span className="font-medium">{post.forumId?.name}</span>
        </div>
      </div>

      {/* AI Summary */}
      {post.aiSummary && (
        <div className="glass-strong rounded-2xl p-5 mb-5 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-indigo-400 to-violet-400 rounded-l-2xl" />
          <div className="pl-2">
            <p className="text-xs font-bold text-gradient mb-2">✨ AI Summary</p>
            <p className="text-sm text-gray-600 leading-relaxed">{post.aiSummary}</p>
          </div>
        </div>
      )}
      {user && !post.aiSummaryLocked && (
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={async () => {
            setSummarizing(true);
            setSummaryError('');
            try {
              await aiApi.summarize(id);
              fetchData();
            } catch (err) {
              setSummaryError(err.message || 'Summary unavailable');
            } finally {
              setSummarizing(false);
            }
          }}
          disabled={summarizing || totalAnswerCount < 2}
          className="text-xs px-4 py-2 glass rounded-xl text-indigo-500 hover:text-indigo-700 font-bold transition-all mb-5 disabled:opacity-50"
        >
          {summarizing ? '✨ Generating summary...' : post.aiSummary ? '✨ Regenerate AI Summary' : totalAnswerCount < 2 ? `✨ AI Summary (needs ${2 - totalAnswerCount} more answer${2 - totalAnswerCount !== 1 ? 's' : ''})` : '✨ Generate AI Summary'}
        </motion.button>
      )}
      {summaryError && <p className="text-xs text-rose-400 mb-4 font-medium">{summaryError}</p>}

      {/* Answers */}
      <h2 className="text-sm font-extrabold tracking-tight mb-4 text-gradient">
        {totalAnswerCount} Answer{totalAnswerCount !== 1 ? 's' : ''}
      </h2>
      {orderedTopLevel.map((a) => renderAnswerTree(a, 0))}

      {/* New Answer Form */}
      {user && (
        <form onSubmit={handleSubmitAnswer} className="mt-6 mb-8">
          <textarea
            placeholder="Write your answer..."
            value={answerContent}
            onChange={(e) => setAnswerContent(e.target.value)}
            required
            minLength={10}
            rows={3}
            className="w-full border border-gray-200 rounded-2xl p-4 text-sm focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 resize-none transition-all glass"
          />
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            type="submit"
            disabled={submitting}
            className="mt-3 px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-violet-500 text-white text-xs rounded-xl font-bold disabled:opacity-50 shadow-lg"
            style={{ boxShadow: '0 4px 14px rgba(99, 102, 241, 0.3)' }}
          >
            {submitting ? 'Posting...' : 'Post Answer'}
          </motion.button>
        </form>
      )}

      {/* Report Modal */}
      {showReport && (
        <ReportModal
          targetType={showReport.type}
          targetId={showReport.id}
          onClose={() => setShowReport(null)}
        />
      )}

      {/* Delete Confirm */}
      {showDeleteConfirm && (
        <ConfirmModal
          title="Delete Post"
          message="Are you sure you want to delete this post? This action can be undone by an admin."
          confirmText="Delete"
          destructive
          onConfirm={handleDeletePost}
          onCancel={() => setShowDeleteConfirm(false)}
        />
      )}
    </motion.div>
  );
}
