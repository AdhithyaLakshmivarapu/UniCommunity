import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { notificationApi } from '../services/api';
import { Link } from 'react-router-dom';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';

const TYPE_COLORS = {
  answer: { bg: 'bg-indigo-500', glow: 'rgba(99, 102, 241, 0.1)' },
  verify: { bg: 'bg-emerald-500', glow: 'rgba(16, 185, 129, 0.1)' },
  vote: { bg: 'bg-amber-500', glow: 'rgba(245, 158, 11, 0.1)' },
  default: { bg: 'bg-cyan-500', glow: 'rgba(6, 182, 212, 0.1)' },
};
const getTypeColor = (type) => TYPE_COLORS[type] || TYPE_COLORS.default;

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchNotifications = useCallback(() => {
    setLoading(true);
    setError(null);
    notificationApi
      .list({ page, limit: 20 })
      .then((res) => {
        setNotifications(res.data.notifications);
        setTotal(res.data.total);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [page]);

  useEffect(() => { fetchNotifications(); }, [fetchNotifications]);

  const handleMarkAllRead = async () => {
    try { await notificationApi.markAllRead(); fetchNotifications(); } catch { }
  };

  const handleMarkRead = async (id) => {
    try {
      await notificationApi.markRead(id);
      setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
    } catch { }
  };

  const getLink = (n) => {
    if (n.referenceType === 'post' && n.referenceId) return `/posts/${n.referenceId}`;
    return null;
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={fetchNotifications} />;

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center shadow-lg" style={{ boxShadow: '0 4px 14px rgba(245, 158, 11, 0.3)' }}>
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
          </div>
          <h1 className="text-lg font-extrabold text-gradient tracking-tight">Notifications</h1>
        </div>
        {notifications.some((n) => !n.isRead) && (
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={handleMarkAllRead}
            className="text-xs text-indigo-500 hover:text-indigo-700 transition-colors font-bold"
          >
            Mark all read
          </motion.button>
        )}
      </div>

      {notifications.length === 0 ? (
        <EmptyState
          icon="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
          title="No notifications"
          description="You'll see notifications here when someone interacts with your content."
        />
      ) : (
        <>
          <div className="glass-strong rounded-2xl overflow-hidden shadow-sm">
            {notifications.map((n, i) => {
              const link = getLink(n);
              const Wrapper = link ? Link : 'div';
              const wrapperProps = link ? { to: link } : {};
              const typeColor = getTypeColor(n.type);
              return (
                <Wrapper
                  key={n._id}
                  {...wrapperProps}
                  onClick={() => !n.isRead && handleMarkRead(n._id)}
                  className={`block px-4 py-3.5 transition-all ${i > 0 ? 'border-t border-gray-100/50' : ''} ${n.isRead ? 'text-gray-400' : 'text-gray-800'
                    }`}
                  style={!n.isRead ? { background: typeColor.glow } : {}}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 transition-all ${n.isRead ? 'bg-transparent' : `${typeColor.bg} shadow-sm`}`} />
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm ${n.isRead ? '' : 'font-medium'}`}>{n.message}</p>
                      <p className="text-[10px] text-gray-400 mt-1 font-medium">{new Date(n.createdAt).toLocaleString()}</p>
                    </div>
                  </div>
                </Wrapper>
              );
            })}
          </div>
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
