import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { forumApi, postApi } from '../services/api';
import PostCard from '../components/PostCard';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';

export default function HomePage() {
  const navigate = useNavigate();
  const [forums, setForums] = useState([]);
  const [forumsError, setForumsError] = useState('');
  const [activeForum, setActiveForum] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    forumApi
      .list()
      .then((res) => setForums(res.data.forums || []))
      .catch((err) => setForumsError(err.message || 'Failed to load forums'));
  }, []);

  const fetchPosts = () => {
    setLoading(true);
    setError('');
    const params = { page, limit: 20 };
    if (activeForum) params.forumId = activeForum;
    postApi
      .list(params)
      .then((res) => {
        setPosts(res.data.posts);
        setTotal(res.data.total);
      })
      .catch((err) => setError(err.message || 'Failed to load posts'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchPosts();
  }, [activeForum, page]);

  // Active forum description
  const activeForumObj = activeForum ? forums.find((f) => f._id === activeForum) : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-extrabold text-gradient tracking-tight">UNI Community</h1>
          <p className="text-xs text-gray-400 mt-0.5">Ask questions, share knowledge</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => navigate('/posts/new')}
          className="px-4 py-2 bg-gradient-to-r from-indigo-500 to-violet-500 text-white text-xs rounded-xl font-bold shadow-lg transition-shadow"
          style={{ boxShadow: '0 4px 14px rgba(99, 102, 241, 0.35)' }}
        >
          + New Post
        </motion.button>
      </div>

      {/* Forum Tabs */}
      {forumsError ? (
        <p className="text-xs text-rose-400 mb-4">{forumsError}</p>
      ) : (
        <div className="flex gap-2 overflow-x-auto pb-3 mb-4 scrollbar-hide">
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => { setActiveForum(null); setPage(1); }}
            className={`shrink-0 px-4 py-2 text-xs rounded-xl font-bold transition-all duration-300 ${!activeForum
              ? 'bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow-lg'
              : 'glass text-gray-500 hover:text-indigo-500'
              }`}
            style={!activeForum ? { boxShadow: '0 4px 14px rgba(99, 102, 241, 0.25)' } : {}}
          >
            All
          </motion.button>
          {forums.map((f) => {
            const isActive = activeForum === f._id;
            return (
              <motion.button
                key={f._id}
                layout
                whileTap={{ scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                onClick={() => { setActiveForum(f._id); setPage(1); }}
                className={`shrink-0 px-4 py-2 text-xs rounded-xl font-bold transition-all duration-300 ${isActive
                  ? 'bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow-lg'
                  : 'glass text-gray-500 hover:text-indigo-500'
                  }`}
                style={isActive ? { boxShadow: '0 4px 14px rgba(99, 102, 241, 0.25)' } : {}}
              >
                {f.name}
              </motion.button>
            );
          })}
        </div>
      )}

      {/* Active forum description */}
      {activeForumObj && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-strong rounded-2xl px-4 py-3 mb-5"
        >
          <p className="text-xs text-gray-500 leading-relaxed">
            <span className="font-bold text-gradient">{activeForumObj.name}</span> — {activeForumObj.description}
          </p>
        </motion.div>
      )}

      {/* Posts */}
      {loading ? (
        <LoadingState message="Loading posts..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchPosts} />
      ) : posts.length === 0 ? (
        <EmptyState
          title="No posts yet"
          description={activeForum ? 'Be the first to post in this forum!' : 'Start a discussion by creating a new post.'}
          action={
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate('/posts/new')}
              className="mt-2 px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-violet-500 text-white text-xs rounded-xl font-bold shadow-lg"
              style={{ boxShadow: '0 4px 14px rgba(99, 102, 241, 0.3)' }}
            >
              Create Post
            </motion.button>
          }
        />
      ) : (
        <>
          <div className="space-y-0">
            {posts.map((post) => (
              <PostCard key={post._id} post={post} />
            ))}
          </div>
          {/* Pagination */}
          {total > 20 && (
            <div className="flex justify-center items-center gap-3 py-6">
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-4 py-2 text-xs glass rounded-xl disabled:opacity-30 hover:text-indigo-500 transition-colors font-medium"
              >
                ← Prev
              </motion.button>
              <span className="text-xs font-bold text-gradient">Page {page}</span>
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={() => setPage((p) => p + 1)}
                disabled={page * 20 >= total}
                className="px-4 py-2 text-xs glass rounded-xl disabled:opacity-30 hover:text-indigo-500 transition-colors font-medium"
              >
                Next →
              </motion.button>
            </div>
          )}
        </>
      )}
    </motion.div>
  );
}
