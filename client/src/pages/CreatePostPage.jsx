import { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { forumApi, postApi, aiApi } from '../services/api';
import LoadingState from '../components/LoadingState';
import ErrorState from '../components/ErrorState';

const FORUM_ACCENT = {
  'Academic Q&A': { gradient: 'from-blue-500 to-indigo-500' },
  'Campus Life': { gradient: 'from-emerald-500 to-teal-500' },
  'Career & Industry': { gradient: 'from-violet-500 to-purple-500' },
};
const getAccent = (name) => FORUM_ACCENT[name] || { gradient: 'from-gray-400 to-slate-500' };

export default function CreatePostPage() {
  const navigate = useNavigate();
  const [forums, setForums] = useState([]);
  const [forumsLoading, setForumsLoading] = useState(true);
  const [forumsError, setForumsError] = useState('');
  const [form, setForm] = useState({ title: '', content: '', forumId: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [similar, setSimilar] = useState([]);
  const [checkingDupes, setCheckingDupes] = useState(false);

  const fetchForums = () => {
    setForumsLoading(true);
    setForumsError('');
    forumApi
      .list()
      .then((res) => setForums(res.data.forums || []))
      .catch((err) => setForumsError(err.message || 'Failed to load forums'))
      .finally(() => setForumsLoading(false));
  };

  useEffect(() => { fetchForums(); }, []);

  const validateFields = () => {
    const errors = {};
    if (!form.forumId) errors.forumId = 'Please select a forum';
    if (!form.title.trim()) errors.title = 'Title is required';
    else if (form.title.trim().length < 5) errors.title = 'Title must be at least 5 characters';
    if (!form.content.trim()) errors.content = 'Content is required';
    else if (form.content.trim().length < 10) errors.content = 'Content must be at least 10 characters';
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const checkDuplicates = useCallback(async () => {
    if (form.title.length < 5 || form.content.length < 10 || !form.forumId) { setSimilar([]); return; }
    setCheckingDupes(true);
    try {
      const res = await aiApi.findSimilar({ title: form.title, content: form.content, forumId: form.forumId });
      setSimilar(res.data.similar || []);
    } catch { setSimilar([]); } finally { setCheckingDupes(false); }
  }, [form.title, form.content, form.forumId]);

  const handleContentBlur = () => { checkDuplicates(); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!validateFields()) return;
    setLoading(true);
    try {
      const res = await postApi.create({ title: form.title.trim(), content: form.content.trim(), forumId: form.forumId });
      navigate(`/posts/${res.data.post._id}`);
    } catch (err) { setError(err.message || 'Failed to create post. Please try again.'); }
    finally { setLoading(false); }
  };

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) setFieldErrors((prev) => { const next = { ...prev }; delete next[field]; return next; });
  };

  const selectedForum = forums.find((f) => f._id === form.forumId);

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
      <button onClick={() => navigate(-1)} className="text-xs text-indigo-400 mb-4 hover:text-indigo-600 transition-colors font-medium">
        &larr; Back
      </button>
      <h1 className="text-lg font-extrabold text-gradient tracking-tight mb-5">New Post</h1>

      {forumsLoading ? (
        <LoadingState message="Loading forums..." />
      ) : forumsError ? (
        <ErrorState message={forumsError} onRetry={fetchForums} />
      ) : forums.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-sm text-gray-500 mb-2 font-medium">No forums available</p>
          <p className="text-xs text-gray-400">Forums need to be created by an admin first.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Forum Selection */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-2">
              Choose a forum <span className="text-rose-400">*</span>
            </label>
            <div className="grid gap-2">
              {forums.map((f) => {
                const accent = getAccent(f.name);
                const selected = form.forumId === f._id;
                return (
                  <motion.button
                    key={f._id}
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    onClick={() => updateField('forumId', f._id)}
                    className={`w-full text-left p-3.5 rounded-2xl border transition-all duration-300 ${selected
                      ? 'border-transparent shadow-lg'
                      : 'glass border-gray-200/50 hover:border-indigo-200'
                      }`}
                    style={selected ? { background: `linear-gradient(135deg, var(--primary-from), var(--primary-to))`, boxShadow: '0 4px 14px rgba(99, 102, 241, 0.25)' } : {}}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className={`w-2.5 h-2.5 rounded-full bg-gradient-to-r ${accent.gradient}`} />
                      <span className={`text-sm font-bold ${selected ? 'text-white' : 'text-gray-700'}`}>
                        {f.name}
                      </span>
                    </div>
                    <p className={`text-xs mt-1 ml-[18px] line-clamp-2 ${selected ? 'text-white/70' : 'text-gray-400'}`}>{f.description}</p>
                  </motion.button>
                );
              })}
            </div>
            {fieldErrors.forumId && <p className="text-rose-500 text-xs mt-1 font-medium">{fieldErrors.forumId}</p>}
          </div>

          {selectedForum && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2 px-3.5 py-2.5 glass rounded-xl text-xs text-gray-500"
            >
              <span className={`w-2 h-2 rounded-full bg-gradient-to-r ${getAccent(selectedForum.name).gradient}`} />
              Posting in <strong className="text-gradient">{selectedForum.name}</strong>
            </motion.div>
          )}

          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1.5">
              Title <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              placeholder="What's your question? (min 5 characters)"
              value={form.title}
              onChange={(e) => updateField('title', e.target.value)}
              maxLength={200}
              className={`w-full px-4 py-3 border rounded-xl text-sm focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all ${fieldErrors.title ? 'border-rose-300 bg-rose-50' : 'border-gray-200'
                }`}
            />
            <div className="flex justify-between mt-1">
              {fieldErrors.title ? <p className="text-rose-500 text-xs font-medium">{fieldErrors.title}</p> : <span />}
              <span className={`text-xs font-medium ${form.title.length > 190 ? 'text-rose-400' : 'text-gray-300'}`}>
                {form.title.length}/200
              </span>
            </div>
          </div>

          {/* Content */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1.5">
              Description <span className="text-rose-400">*</span>
            </label>
            <textarea
              placeholder="Describe your question in detail (min 10 characters)"
              rows={6}
              maxLength={10000}
              value={form.content}
              onChange={(e) => updateField('content', e.target.value)}
              onBlur={handleContentBlur}
              className={`w-full border rounded-xl p-4 text-sm focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 resize-none transition-all ${fieldErrors.content ? 'border-rose-300 bg-rose-50' : 'border-gray-200'
                }`}
            />
            <div className="flex justify-between mt-1">
              {fieldErrors.content ? <p className="text-rose-500 text-xs font-medium">{fieldErrors.content}</p> : <span />}
              <span className={`text-xs font-medium ${form.content.length > 9800 ? 'text-rose-400' : 'text-gray-300'}`}>
                {form.content.length}/10000
              </span>
            </div>
          </div>

          {checkingDupes && <p className="text-xs text-indigo-400 font-medium animate-pulse">Checking for similar posts...</p>}
          {similar.length > 0 && (
            <div className="border border-amber-200 bg-amber-50 rounded-xl p-3.5">
              <p className="text-xs font-bold text-amber-700 mb-2">⚠ Similar questions already exist:</p>
              {similar.map((s) => (
                <Link key={s._id} to={`/posts/${s._id}`} className="block text-xs text-amber-800 underline mb-1 font-medium hover:text-amber-900">
                  {s.title} ({Math.round(s.similarity * 100)}% match)
                </Link>
              ))}
            </div>
          )}

          {error && (
            <div className="border border-rose-200 bg-rose-50 rounded-xl p-3.5">
              <p className="text-rose-600 text-sm font-medium">{error}</p>
            </div>
          )}

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            type="submit"
            disabled={loading || !form.forumId}
            className="w-full py-3 bg-gradient-to-r from-indigo-500 to-violet-500 text-white rounded-xl text-sm font-bold disabled:opacity-50 shadow-lg transition-shadow"
            style={{ boxShadow: '0 4px 14px rgba(99, 102, 241, 0.35)' }}
          >
            {loading ? 'Creating...' : '✨ Create Post'}
          </motion.button>
        </form>
      )}
    </motion.div>
  );
}
