import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { adminApi } from '../services/api';
import { Link } from 'react-router-dom';
import LoadingState from '../components/LoadingState';
import ErrorState from '../components/ErrorState';
import AdminNav from '../components/AdminNav';

/* ── sparkline (decorative) ── */
const Spark = ({ color = '#6366f1' }) => {
  const [pts] = useState(() =>
    Array.from({ length: 8 }, (_, i) => `${(i / 7) * 56},${18 - Math.random() * 12 - 3}`).join(' ')
  );
  return (
    <svg viewBox="0 0 56 22" className="w-14 h-5 opacity-50">
      <polyline fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" points={pts} />
    </svg>
  );
};

/* ── config ── */
const STAT_CARDS = [
  { key: 'totalUsers',   label: 'Total Users',  color: '#6366f1', bg: 'from-indigo-500/10 to-violet-500/10',   icon: 'M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128H5.228A2 2 0 013 17.16V17a6.003 6.003 0 017.212-5.794' },
  { key: 'totalPosts',   label: 'Total Posts',   color: '#0ea5e9', bg: 'from-sky-500/10 to-blue-500/10',       icon: 'M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z' },
  { key: 'totalAnswers', label: 'Total Answers', color: '#10b981', bg: 'from-emerald-500/10 to-teal-500/10',   icon: 'M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z' },
  { key: 'totalForums',  label: 'Forums',        color: '#8b5cf6', bg: 'from-violet-500/10 to-purple-500/10',  icon: 'M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6z' },
];

const ALERT_CARDS = [
  { key: 'openReports',    label: 'Open Reports',    color: '#f43f5e', bg: 'from-rose-500/10 to-pink-500/10',   to: '/admin/reports',   icon: 'M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z' },
  { key: 'pendingUsers',   label: 'Pending Faculty',  color: '#f59e0b', bg: 'from-amber-500/10 to-orange-500/10', to: '/admin/approvals', icon: 'M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z' },
  { key: 'suspendedUsers', label: 'Suspended',        color: '#64748b', bg: 'from-slate-500/10 to-gray-500/10',  to: '/admin/users',     icon: 'M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636' },
];

/* ── time helper ── */
function timeAgo(date) {
  const s = (Date.now() - new Date(date).getTime()) / 1000;
  if (s < 60)    return 'just now';
  if (s < 3600)  return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 604800)return `${Math.floor(s / 86400)}d ago`;
  return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/* ══════════ PAGE ══════════ */
export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    Promise.all([
      adminApi.getDashboard(),
      adminApi.getLogs({ page: 1, limit: 8 }),
    ])
      .then(([dashRes, logsRes]) => {
        setStats(dashRes.data);
        setLogs(logsRes.data.logs);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} />;
  if (!stats) return null;

  const now = new Date();
  const greeting = now.getHours() < 12 ? 'Good morning' : now.getHours() < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} className="space-y-5 pb-6">

      {/* ── Hero header ── */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-violet-950 p-5 shadow-2xl">
        <div className="absolute inset-0 opacity-40" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.07) 1px, transparent 0)', backgroundSize: '20px 20px' }} />
        <div className="absolute -right-10 -top-10 w-36 h-36 bg-gradient-to-br from-indigo-500/20 to-violet-500/20 rounded-full blur-2xl" />
        <div className="absolute right-8 -bottom-8 w-24 h-24 bg-gradient-to-br from-violet-500/15 to-fuchsia-500/15 rounded-full blur-xl" />
        <div className="relative z-10">
          <p className="text-indigo-300/60 text-[10px] font-semibold tracking-widest uppercase">{greeting}, Admin</p>
          <h1 className="text-xl font-black text-white mt-1 tracking-tight">Command Center</h1>
          <p className="text-indigo-300/40 text-[10px] mt-1">{now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
      </div>

      {/* ── Nav tabs ── */}
      <AdminNav badge={{ '/admin/approvals': stats.pendingUsers, '/admin/reports': stats.openReports }} />

      {/* ── Primary stats ── */}
      <section className="grid grid-cols-2 gap-3">
        {STAT_CARDS.map((s, i) => (
          <motion.div
            key={s.key}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${s.bg} border border-white/60 p-4`}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[10px] text-gray-500 font-semibold tracking-wide uppercase">{s.label}</p>
                <p className="text-3xl font-black mt-1.5 tracking-tight" style={{ color: s.color }}>{stats[s.key] ?? 0}</p>
              </div>
              <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: s.color + '14' }}>
                <svg className="w-4.5 h-4.5" style={{ color: s.color }} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d={s.icon} />
                </svg>
              </div>
            </div>
            <div className="mt-2"><Spark color={s.color} /></div>
          </motion.div>
        ))}
      </section>

      {/* ── Needs-attention row ── */}
      <section>
        <h2 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2.5 flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse" /> Needs Attention
        </h2>
        <div className="grid grid-cols-3 gap-2">
          {ALERT_CARDS.map((a) => {
            const val = stats[a.key] ?? 0;
            const hot = val > 0;
            return (
              <Link key={a.key} to={a.to}>
                <motion.div
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  className={`relative p-3 rounded-2xl border text-center transition-all ${
                    hot ? `bg-gradient-to-br ${a.bg} border-transparent shadow-sm` : 'bg-white/60 border-gray-100'
                  }`}
                >
                  <div className="w-8 h-8 mx-auto rounded-xl flex items-center justify-center mb-1" style={{ backgroundColor: hot ? a.color + '16' : '#f1f5f9' }}>
                    <svg className="w-4 h-4" style={{ color: hot ? a.color : '#94a3b8' }} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d={a.icon} />
                    </svg>
                  </div>
                  <p className="text-xl font-black" style={{ color: hot ? a.color : '#cbd5e1' }}>{val}</p>
                  <p className="text-[9px] text-gray-400 font-semibold leading-tight mt-0.5">{a.label}</p>
                  {hot && <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: a.color }} />}
                </motion.div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ── Quick Actions ── */}
      <section>
        <h2 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2.5">Quick Actions</h2>
        <div className="grid grid-cols-2 gap-2.5">
          {[
            { to: '/admin/users',     label: 'Manage Users',  desc: 'Roles & moderation',         gradient: 'from-indigo-500 to-violet-500', glow: 'rgba(99,102,241,.2)' },
            { to: '/admin/approvals', label: 'Faculty Queue',  desc: `${stats.pendingUsers ?? 0} pending`, gradient: 'from-amber-500 to-orange-500', glow: 'rgba(245,158,11,.2)' },
            { to: '/admin/reports',   label: 'Review Reports', desc: `${stats.openReports ?? 0} open`,     gradient: 'from-rose-500 to-pink-500',   glow: 'rgba(244,63,94,.2)' },
            { to: '/',                label: 'View Community', desc: 'Browse as user',             gradient: 'from-emerald-500 to-teal-500', glow: 'rgba(16,185,129,.2)' },
          ].map((a) => (
            <Link key={a.to + a.label} to={a.to}>
              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} className="p-4 rounded-2xl bg-white border border-gray-100 hover:border-gray-200 transition-all shadow-sm hover:shadow-md">
                <div className={`w-8 h-8 rounded-xl bg-gradient-to-br ${a.gradient} flex items-center justify-center mb-2.5 shadow-lg`} style={{ boxShadow: `0 4px 14px ${a.glow}` }}>
                  <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                  </svg>
                </div>
                <p className="text-xs font-bold text-gray-800">{a.label}</p>
                <p className="text-[10px] text-gray-400 mt-0.5">{a.desc}</p>
              </motion.div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Activity Feed ── */}
      <section>
        <h2 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2.5">Recent Activity</h2>
        {logs.length === 0 ? (
          <div className="flex flex-col items-center py-10 text-center">
            <div className="w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center mb-3">
              <svg className="w-6 h-6 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <p className="text-xs text-gray-400 font-medium">No activity yet</p>
            <p className="text-[10px] text-gray-300 mt-0.5">Admin actions will appear here</p>
          </div>
        ) : (
          <div className="space-y-1.5">
            <AnimatePresence>
              {logs.map((log, i) => (
                <motion.div
                  key={log._id}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="flex items-center gap-3 px-3.5 py-2.5 bg-white rounded-xl border border-gray-100 hover:border-indigo-100 transition-colors"
                >
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-50 to-violet-50 flex items-center justify-center shrink-0">
                    <span className="text-[10px] font-black text-indigo-400">{log.adminId?.name?.charAt(0)?.toUpperCase() || 'A'}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] text-gray-700 truncate">
                      <span className="font-bold">{log.adminId?.name || 'Admin'}</span>
                      <span className="text-gray-400 ml-1">{log.action}</span>
                    </p>
                    {log.details && <p className="text-[10px] text-gray-300 truncate">{log.details}</p>}
                  </div>
                  <span className="text-[10px] text-gray-300 font-medium shrink-0 tabular-nums">{timeAgo(log.createdAt)}</span>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </section>
    </motion.div>
  );
}
