import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { archiveApi } from '../services/api';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';

const CATEGORY_COLORS = {
  general: 'from-indigo-500 to-violet-500',
  academic: 'from-blue-500 to-cyan-500',
  career: 'from-emerald-500 to-teal-500',
  campus: 'from-amber-500 to-orange-500',
};
const getCategoryColor = (cat) => CATEGORY_COLORS[cat?.toLowerCase()] || CATEGORY_COLORS.general;

export default function ArchivePage() {
  const [archives, setArchives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState('');

  const fetchArchives = () => {
    setLoading(true); setError('');
    const params = { page, limit: 20 };
    if (category) params.category = category;
    archiveApi.list(params)
      .then((res) => { setArchives(res.data.archives); setTotal(res.data.total); })
      .catch((err) => setError(err.message || 'Failed to load archives'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchArchives(); }, [category, page]);

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
      <div className="flex items-center gap-3 mb-5">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center shadow-lg" style={{ boxShadow: '0 4px 14px rgba(16, 185, 129, 0.3)' }}>
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8" />
          </svg>
        </div>
        <div>
          <h1 className="text-lg font-extrabold text-gradient tracking-tight">Archive</h1>
          <p className="text-xs text-gray-400">Verified answers preserved for reference</p>
        </div>
      </div>

      <div className="relative mb-5">
        <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="text"
          placeholder="Filter by category..."
          value={category}
          onChange={(e) => { setCategory(e.target.value); setPage(1); }}
          className="w-full pl-10 pr-4 py-2.5 glass rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200 transition-all"
        />
      </div>

      {loading ? (
        <LoadingState message="Loading archives..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchArchives} />
      ) : archives.length === 0 ? (
        <EmptyState title="No archived entries" description={category ? 'No archives match this category.' : 'Verified answers will appear here once archived.'} />
      ) : (
        <>
          {archives.map((a) => (
            <motion.div
              key={a._id}
              whileHover={{ y: -2 }}
              className="glass-strong rounded-2xl p-4 mb-3 card-glow relative overflow-hidden"
            >
              <div className={`absolute top-0 left-0 w-1 h-full bg-gradient-to-b ${getCategoryColor(a.category)} rounded-l-2xl`} />
              <div className="pl-2">
                <Link to={`/posts/${a.postId?._id}`} className="hover:opacity-80 transition-opacity">
                  <h3 className="text-sm font-bold text-gray-900 tracking-tight">{a.postId?.title || 'Untitled'}</h3>
                </Link>
                <p className="text-xs text-gray-500 mt-1.5 leading-relaxed line-clamp-3">{a.answerId?.content}</p>
                <div className="flex items-center gap-3 mt-3 text-xs text-gray-400">
                  <span className={`px-2 py-0.5 rounded-md text-white text-[10px] font-bold bg-gradient-to-r ${getCategoryColor(a.category)}`}>{a.category}</span>
                  <span className="font-medium">{a.postId?.forumId?.name}</span>
                  <span>by <span className="font-medium text-gray-500">{a.createdBy?.name}</span></span>
                </div>
              </div>
            </motion.div>
          ))}
          {total > 20 && (
            <div className="flex justify-center items-center gap-3 py-6">
              <motion.button whileTap={{ scale: 0.97 }} onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="px-4 py-2 text-xs glass rounded-xl disabled:opacity-30 font-medium">← Prev</motion.button>
              <span className="text-xs font-bold text-gradient">Page {page}</span>
              <motion.button whileTap={{ scale: 0.97 }} onClick={() => setPage((p) => p + 1)} disabled={page * 20 >= total} className="px-4 py-2 text-xs glass rounded-xl disabled:opacity-30 font-medium">Next →</motion.button>
            </div>
          )}
        </>
      )}
    </motion.div>
  );
}
