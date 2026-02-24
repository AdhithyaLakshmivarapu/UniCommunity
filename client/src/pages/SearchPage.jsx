import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { searchApi, forumApi, aiApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import PostCard from '../components/PostCard';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';

export default function SearchPage() {
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [forums, setForums] = useState([]);
  const [filters, setFilters] = useState({ forumId: '', verifiedOnly: false, unansweredOnly: false, hasAiSummary: false, sortBy: 'newest' });
  const [showFilters, setShowFilters] = useState(false);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [searched, setSearched] = useState(false);
  const [aiMode, setAiMode] = useState(false);

  useEffect(() => { forumApi.list().then((res) => setForums(res.data.forums)).catch(() => { }); }, []);

  const doSearch = () => {
    if (!query.trim() && aiMode) return;
    setLoading(true); setError(null); setSearched(true);

    if (aiMode && query.trim()) {
      // AI semantic search
      const params = { q: query.trim(), limit: 20 };
      if (filters.forumId) params.forumId = filters.forumId;
      aiApi.semanticSearch(params)
        .then((res) => { setPosts(res.data.posts || []); setTotal(res.data.total || 0); })
        .catch((err) => setError(err.message || 'AI search failed'))
        .finally(() => setLoading(false));
    } else {
      // Regular text search
      const params = { page, limit: 20 };
      if (query.trim()) params.q = query.trim();
      if (filters.forumId) params.forumId = filters.forumId;
      if (filters.verifiedOnly) params.verifiedOnly = true;
      if (filters.unansweredOnly) params.unansweredOnly = true;
      if (filters.hasAiSummary) params.hasAiSummary = true;
      if (filters.sortBy) params.sortBy = filters.sortBy;
      searchApi.search(params)
        .then((res) => { setPosts(res.data.posts); setTotal(res.data.total); })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));
    }
  };

  useEffect(() => { if (searched && !aiMode) doSearch(); }, [page]);

  const handleSearch = (e) => { e.preventDefault(); setPage(1); doSearch(); };

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
      <div className="flex items-center gap-3 mb-5">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center shadow-lg" style={{ boxShadow: '0 4px 14px rgba(6, 182, 212, 0.3)' }}>
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <h1 className="text-lg font-extrabold text-gradient tracking-tight">Search</h1>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2 mb-4">
        <div className="flex-1 relative">
          <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder={aiMode ? 'Describe what you\'re looking for...' : 'Search posts...'}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 glass rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200 transition-all"
          />
        </div>
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          type="submit"
          className="px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-violet-500 text-white text-xs rounded-xl font-bold shadow-lg"
          style={{ boxShadow: '0 4px 14px rgba(99, 102, 241, 0.3)' }}
        >
          Search
        </motion.button>
      </form>

      {/* AI Search Toggle */}
      {user && (
        <div className="flex items-center gap-3 mb-4">
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => { setAiMode(!aiMode); setPosts([]); setSearched(false); setError(null); }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${aiMode
              ? 'bg-gradient-to-r from-violet-500 to-purple-500 text-white shadow-lg'
              : 'glass text-gray-500 hover:text-indigo-500'
              }`}
            style={aiMode ? { boxShadow: '0 4px 14px rgba(139, 92, 246, 0.3)' } : {}}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456z" />
            </svg>
            {aiMode ? '✨ AI Search Active' : '✨ Enable AI Search'}
          </motion.button>
          {aiMode && (
            <motion.p
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-xs text-violet-400 font-medium"
            >
              Uses AI to find semantically similar posts
            </motion.p>
          )}
        </div>
      )}

      {!aiMode && (
        <>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="text-xs text-indigo-400 hover:text-indigo-600 mb-4 flex items-center gap-1.5 transition-colors font-bold"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
            </svg>
            {showFilters ? 'Hide Filters' : 'Show Filters'}
          </button>

          {showFilters && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-strong rounded-2xl p-4 mb-5 space-y-3"
            >
              <div>
                <label className="text-xs text-gray-500 font-semibold mb-1 block">Forum</label>
                <select value={filters.forumId} onChange={(e) => setFilters({ ...filters, forumId: e.target.value })} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm bg-white/50 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all">
                  <option value="">All Forums</option>
                  {forums.map((f) => (<option key={f._id} value={f._id}>{f.name}</option>))}
                </select>
              </div>
              <div>
                <label className="text-xs text-gray-500 font-semibold mb-1 block">Sort by</label>
                <select value={filters.sortBy} onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm bg-white/50 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all">
                  <option value="newest">Newest</option>
                  <option value="oldest">Oldest</option>
                  <option value="mostAnswered">Most Answered</option>
                </select>
              </div>
              <div className="flex flex-wrap gap-4 pt-1">
                {[
                  { key: 'verifiedOnly', label: 'Verified only', color: 'accent-emerald-500' },
                  { key: 'unansweredOnly', label: 'Unanswered', color: 'accent-amber-500' },
                  { key: 'hasAiSummary', label: 'Has AI Summary', color: 'accent-indigo-500' },
                ].map((opt) => (
                  <label key={opt.key} className="flex items-center gap-1.5 text-xs text-gray-500 font-medium cursor-pointer">
                    <input type="checkbox" checked={filters[opt.key]} onChange={(e) => setFilters({ ...filters, [opt.key]: e.target.checked })} className="rounded border-gray-300 text-indigo-500 focus:ring-indigo-400" />
                    {opt.label}
                  </label>
                ))}
              </div>
            </motion.div>
          )}
        </>
      )}

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} onRetry={doSearch} />
      ) : !searched ? (
        <EmptyState icon="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" title="Search for discussions" description="Enter a keyword or use filters to find posts" />
      ) : posts.length === 0 ? (
        <EmptyState icon="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" title="No results found" description={aiMode ? "Try different wording — AI search works best with descriptive queries" : "Try different keywords or adjust your filters"} />
      ) : (
        <>
          <p className="text-xs text-gray-400 mb-3 font-medium">
            <span className="text-gradient font-bold">{total}</span> result{total !== 1 ? 's' : ''}
            {aiMode && <span className="ml-1.5 text-violet-400">(ranked by AI relevance)</span>}
          </p>
          {posts.map((post) => (
            <div key={post._id} className="relative">
              {aiMode && post.similarity && (
                <div className="absolute top-2 right-2 z-10 px-2 py-0.5 rounded-lg bg-violet-100 text-violet-600 text-[10px] font-bold">
                  {Math.round(post.similarity * 100)}% match
                </div>
              )}
              <PostCard post={post} />
            </div>
          ))}
          {!aiMode && total > 20 && (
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
