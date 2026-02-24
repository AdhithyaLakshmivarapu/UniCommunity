import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { adminApi } from '../services/api';
import ConfirmModal from '../components/ConfirmModal';
import LoadingState from '../components/LoadingState';
import ErrorState from '../components/ErrorState';
import EmptyState from '../components/EmptyState';
import AdminNav from '../components/AdminNav';

const TYPE_STYLES = {
  post:   { gradient: 'from-sky-500 to-blue-500',   bg: 'bg-sky-50',   text: 'text-sky-600' },
  answer: { gradient: 'from-violet-500 to-purple-500', bg: 'bg-violet-50', text: 'text-violet-600' },
};

const STATUS_STYLES = {
  pending:  { dot: 'bg-amber-400',   text: 'text-amber-600',   bg: 'bg-amber-50'   },
  resolved: { dot: 'bg-emerald-400', text: 'text-emerald-600', bg: 'bg-emerald-50' },
};

function timeAgo(date) {
  const s = (Date.now() - new Date(date).getTime()) / 1000;
  if (s < 60)    return 'just now';
  if (s < 3600)  return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 604800)return `${Math.floor(s / 86400)}d ago`;
  return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function AdminReportsPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [confirm, setConfirm] = useState(null);
  const [expanded, setExpanded] = useState(null);

  const fetchReports = () => {
    setLoading(true); setError(null);
    adminApi.getReports({ page, limit: 20 })
      .then((res) => { setReports(res.data.reports); setTotal(res.data.total); })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchReports(); }, [page]);

  const handleAction = async (reportId, action) => {
    try { await adminApi.resolveReport(reportId, { action }); fetchReports(); } catch { }
    setConfirm(null);
  };

  const totalPages = Math.ceil(total / 20);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={fetchReports} />;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} className="space-y-5 pb-6">

      {/* ── Header ── */}
      <div>
        <h1 className="text-xl font-black text-gray-900 tracking-tight">Reports</h1>
        <p className="text-[11px] text-gray-400 mt-0.5">Review & moderate flagged content</p>
      </div>

      <AdminNav badge={{ '/admin/reports': total }} />

      {reports.length === 0 ? (
        <EmptyState
          title="No open reports"
          description="All reports have been resolved. Great job!"
          icon="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      ) : (
        <>
          {/* Count bar */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 border border-rose-200/60 rounded-xl">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse" />
              <span className="text-[10px] font-bold text-rose-600">{total} report{total !== 1 ? 's' : ''}</span>
            </div>
          </div>

          {/* Report cards */}
          <div className="space-y-2.5">
            <AnimatePresence>
              {reports.map((r, i) => {
                const ts = TYPE_STYLES[r.targetType] || TYPE_STYLES.post;
                const ss = STATUS_STYLES[r.status] || STATUS_STYLES.pending;
                const isOpen = expanded === r._id;

                return (
                  <motion.div
                    key={r._id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="bg-white rounded-2xl border border-gray-100 overflow-hidden transition-all hover:border-rose-100"
                  >
                    {/* Header row */}
                    <button
                      onClick={() => setExpanded(isOpen ? null : r._id)}
                      className="w-full text-left px-4 py-3.5 flex items-start gap-3 hover:bg-gray-50/50 transition-colors"
                    >
                      {/* Icon */}
                      <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${ts.gradient} flex items-center justify-center shrink-0 mt-0.5 shadow-sm`}>
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3 3v1.5M3 21v-6m0 0l2.77-.693a9 9 0 016.208.682l.108.054a9 9 0 006.086.71l3.114-.732a48.524 48.524 0 01-.005-10.499l-3.11.732a9 9 0 01-6.085-.711l-.108-.054a9 9 0 00-6.208-.682L3 4.5M3 15V4.5" />
                        </svg>
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                          <span className={`inline-flex items-center px-1.5 py-0.5 rounded-md text-[9px] font-bold capitalize ${ts.bg} ${ts.text}`}>
                            {r.targetType}
                          </span>
                          <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md ${ss.bg}`}>
                            <span className={`w-1 h-1 rounded-full ${ss.dot}`} />
                            <span className={`text-[9px] font-bold capitalize ${ss.text}`}>{r.status}</span>
                          </span>
                          <span className="text-[9px] text-gray-300 font-medium">{timeAgo(r.createdAt)}</span>
                        </div>
                        <p className="text-xs text-gray-700 font-medium truncate leading-relaxed">{r.reason}</p>
                        <p className="text-[10px] text-gray-400 mt-0.5">
                          by <span className="font-semibold">{r.reportedBy?.name || 'Unknown'}</span>
                        </p>
                      </div>

                      {/* Chevron */}
                      <svg className={`w-4 h-4 text-gray-300 transition-transform shrink-0 mt-1 ${isOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>

                    {/* Expanded details */}
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="px-4 pb-4 border-t border-gray-50 pt-3 space-y-3"
                      >
                        {/* Reported content card */}
                        <div className="bg-gray-50 rounded-xl p-3.5 border border-gray-100">
                          <p className="text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-2">Reported Content</p>
                          {r.targetType === 'post' && r.targetId?.title && (
                            <p className="text-xs font-bold text-gray-700 mb-1">{r.targetId.title}</p>
                          )}
                          <p className="text-[11px] text-gray-600 leading-relaxed line-clamp-4">
                            {r.targetId?.content || 'Content unavailable'}
                          </p>
                          <div className="flex items-center gap-2 mt-2.5 pt-2 border-t border-gray-100">
                            <div className="w-5 h-5 rounded-md bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                              <span className="text-[8px] font-bold text-white">
                                {(r.targetType === 'post' ? r.targetId?.authorId?.name : r.targetId?.authorId?.name)?.charAt(0)?.toUpperCase() || '?'}
                              </span>
                            </div>
                            <span className="text-[10px] text-gray-500 font-medium">
                              {r.targetType === 'post' ? r.targetId?.authorId?.name : r.targetId?.authorId?.name || 'Unknown author'}
                            </span>
                          </div>
                        </div>

                        {/* Action buttons */}
                        <div className="grid grid-cols-3 gap-2">
                          <motion.button
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleAction(r._id, 'dismiss')}
                            className="py-2.5 bg-white border border-gray-200 text-[10px] rounded-xl text-gray-500 hover:text-gray-700 hover:border-gray-300 transition-all font-bold flex items-center justify-center gap-1"
                          >
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                            Dismiss
                          </motion.button>
                          <motion.button
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setConfirm({ reportId: r._id, action: 'deleteContent' })}
                            className="py-2.5 bg-gradient-to-r from-rose-500 to-pink-500 text-white text-[10px] rounded-xl font-bold shadow-md flex items-center justify-center gap-1"
                            style={{ boxShadow: '0 4px 12px rgba(244,63,94,.2)' }}
                          >
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                            </svg>
                            Delete
                          </motion.button>
                          <motion.button
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setConfirm({ reportId: r._id, action: 'suspendUser' })}
                            className="py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[10px] rounded-xl font-bold shadow-md flex items-center justify-center gap-1"
                            style={{ boxShadow: '0 4px 12px rgba(245,158,11,.2)' }}
                          >
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                            </svg>
                            Suspend
                          </motion.button>
                        </div>
                      </motion.div>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 pt-4">
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="w-8 h-8 flex items-center justify-center bg-white border border-gray-200 rounded-lg disabled:opacity-30 text-xs text-gray-500 hover:border-indigo-200 transition-colors"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" /></svg>
              </motion.button>
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                  const p = i + 1;
                  return (
                    <button
                      key={p}
                      onClick={() => setPage(p)}
                      className={`w-8 h-8 text-[11px] font-bold rounded-lg transition-all ${
                        page === p ? 'bg-indigo-500 text-white shadow-md' : 'text-gray-400 hover:bg-gray-50'
                      }`}
                    >
                      {p}
                    </button>
                  );
                })}
              </div>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => setPage((p) => p + 1)}
                disabled={page >= totalPages}
                className="w-8 h-8 flex items-center justify-center bg-white border border-gray-200 rounded-lg disabled:opacity-30 text-xs text-gray-500 hover:border-indigo-200 transition-colors"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" /></svg>
              </motion.button>
            </div>
          )}
        </>
      )}

      {confirm && (
        <ConfirmModal
          title={confirm.action === 'deleteContent' ? 'Delete Reported Content?' : 'Suspend Author?'}
          message={
            confirm.action === 'deleteContent'
              ? 'This will permanently remove the reported content.'
              : 'This will suspend the author of the reported content.'
          }
          confirmText={confirm.action === 'deleteContent' ? 'Delete' : 'Suspend'}
          destructive
          onConfirm={() => handleAction(confirm.reportId, confirm.action)}
          onCancel={() => setConfirm(null)}
        />
      )}
    </motion.div>
  );
}
