import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { adminApi } from '../services/api';
import ConfirmModal from '../components/ConfirmModal';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import AdminNav from '../components/AdminNav';

export default function AdminApprovalsPage() {
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [processing, setProcessing] = useState(null);

  const fetchPending = () => {
    setLoading(true); setError(null);
    adminApi.getPendingUsers()
      .then((res) => setPending(res.data.users))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchPending(); }, []);

  const handleAction = async (userId, action) => {
    setProcessing(userId);
    try { await adminApi.approveUser(userId, { action }); fetchPending(); } catch { }
    setProcessing(null);
    setConfirm(null);
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={fetchPending} />;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} className="space-y-5 pb-6">

      {/* ── Header ── */}
      <div>
        <h1 className="text-xl font-black text-gray-900 tracking-tight">Approvals</h1>
        <p className="text-[11px] text-gray-400 mt-0.5">Review & approve faculty registrations</p>
      </div>

      <AdminNav badge={{ '/admin/approvals': pending.length }} />

      {/* ── Queue status ── */}
      <div className={`flex items-center gap-3 p-3.5 rounded-2xl border ${
        pending.length > 0
          ? 'bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200/60'
          : 'bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-200/60'
      }`}>
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
          pending.length > 0 ? 'bg-amber-100' : 'bg-emerald-100'
        }`}>
          {pending.length > 0 ? (
            <svg className="w-4.5 h-4.5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          ) : (
            <svg className="w-4.5 h-4.5 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          )}
        </div>
        <div>
          <p className={`text-xs font-bold ${pending.length > 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
            {pending.length > 0 ? `${pending.length} pending approval${pending.length !== 1 ? 's' : ''}` : 'All clear!'}
          </p>
          <p className={`text-[10px] ${pending.length > 0 ? 'text-amber-500' : 'text-emerald-500'}`}>
            {pending.length > 0 ? 'Faculty registrations awaiting review' : 'No pending faculty registrations'}
          </p>
        </div>
      </div>

      {/* ── Approval list ── */}
      {pending.length === 0 ? (
        <EmptyState
          title="No pending approvals"
          description="All faculty registrations have been processed."
          icon="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      ) : (
        <div className="space-y-2.5">
          <AnimatePresence>
            {pending.map((u, i) => (
              <motion.div
                key={u._id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20, height: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-white rounded-2xl border border-gray-100 hover:border-amber-200/60 p-4 transition-all hover:shadow-sm"
              >
                <div className="flex items-center gap-3">
                  {/* Avatar */}
                  <div className="relative">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-400 to-orange-400 flex items-center justify-center text-sm font-bold text-white shadow-md" style={{ boxShadow: '0 4px 12px rgba(245,158,11,.2)' }}>
                      {u.name?.charAt(0)?.toUpperCase()}
                    </div>
                    <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-amber-400 border-2 border-white rounded-full flex items-center justify-center">
                      <svg className="w-2 h-2 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                      </svg>
                    </span>
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-gray-800 truncate">{u.name}</p>
                    <p className="text-[10px] text-gray-400 truncate">{u.email}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-amber-50 rounded-md">
                        <span className="w-1 h-1 rounded-full bg-amber-400" />
                        <span className="text-[9px] font-bold text-amber-600">Faculty</span>
                      </span>
                      <span className="text-[9px] text-gray-300">
                        Registered {new Date(u.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 mt-3 pt-3 border-t border-gray-50">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    disabled={processing === u._id}
                    onClick={() => handleAction(u._id, 'approve')}
                    className="flex-1 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-xs rounded-xl font-bold shadow-md disabled:opacity-50 flex items-center justify-center gap-1.5"
                    style={{ boxShadow: '0 4px 12px rgba(16,185,129,.2)' }}
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                    </svg>
                    Approve
                  </motion.button>
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    disabled={processing === u._id}
                    onClick={() => setConfirm({ userId: u._id, name: u.name })}
                    className="flex-1 py-2.5 bg-white border border-gray-200 text-xs text-rose-500 rounded-xl hover:border-rose-200 hover:bg-rose-50 transition-all font-bold disabled:opacity-50 flex items-center justify-center gap-1.5"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    Reject
                  </motion.button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {confirm && (
        <ConfirmModal
          title={`Reject ${confirm.name}?`}
          message="This will prevent this user from accessing the platform."
          confirmText="Reject"
          destructive
          onConfirm={() => handleAction(confirm.userId, 'reject')}
          onCancel={() => setConfirm(null)}
        />
      )}
    </motion.div>
  );
}
