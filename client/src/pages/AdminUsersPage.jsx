import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { adminApi } from '../services/api';
import RoleBadge from '../components/RoleBadge';
import ConfirmModal from '../components/ConfirmModal';
import LoadingState from '../components/LoadingState';
import ErrorState from '../components/ErrorState';
import EmptyState from '../components/EmptyState';
import AdminNav from '../components/AdminNav';

const STATUS_COLORS = {
  active:    { dot: 'bg-emerald-400', text: 'text-emerald-600', bg: 'bg-emerald-50' },
  suspended: { dot: 'bg-amber-400',   text: 'text-amber-600',   bg: 'bg-amber-50'   },
  banned:    { dot: 'bg-rose-400',     text: 'text-rose-600',    bg: 'bg-rose-50'     },
  pending:   { dot: 'bg-yellow-400',   text: 'text-yellow-600',  bg: 'bg-yellow-50'   },
};

const AVATAR_COLORS = [
  'from-indigo-400 to-violet-400',
  'from-emerald-400 to-teal-400',
  'from-sky-400 to-blue-400',
  'from-rose-400 to-pink-400',
  'from-amber-400 to-orange-400',
  'from-violet-400 to-purple-400',
];

function avatarGrad(name) {
  const idx = (name?.charCodeAt(0) || 0) % AVATAR_COLORS.length;
  return AVATAR_COLORS[idx];
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [confirm, setConfirm] = useState(null);

  const fetchUsers = () => {
    setLoading(true); setError(null);
    const params = { page, limit: 20 };
    if (search.trim()) params.q = search.trim();
    if (roleFilter) params.role = roleFilter;
    if (statusFilter) params.status = statusFilter;
    adminApi.getUsers(params)
      .then((res) => { setUsers(res.data.users); setTotal(res.data.total); })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchUsers(); }, [page, roleFilter, statusFilter]);

  const handleSearch = (e) => { e.preventDefault(); setPage(1); fetchUsers(); };

  const handleAction = async (userId, action, data = {}) => {
    try { await adminApi.updateUser(userId, { action, ...data }); fetchUsers(); } catch { }
    setConfirm(null);
  };

  const totalPages = Math.ceil(total / 20);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} className="space-y-5 pb-6">

      {/* ── Header ── */}
      <div>
        <h1 className="text-xl font-black text-gray-900 tracking-tight">Users</h1>
        <p className="text-[11px] text-gray-400 mt-0.5">Manage roles, status & moderation</p>
      </div>

      <AdminNav />

      {/* ── Search & Filters ── */}
      <div className="space-y-2">
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="flex-1 relative">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-300 transition-all placeholder:text-gray-300"
            />
          </div>
          <motion.button
            whileTap={{ scale: 0.95 }}
            type="submit"
            className="px-4 py-2.5 bg-gradient-to-r from-indigo-500 to-violet-500 text-white text-[11px] rounded-xl font-bold shadow-md"
            style={{ boxShadow: '0 4px 14px rgba(99,102,241,.25)' }}
          >
            Search
          </motion.button>
        </form>

        <div className="flex gap-2">
          {[
            { value: roleFilter, setter: setRoleFilter, placeholder: 'All Roles', options: ['student', 'faculty', 'admin'] },
            { value: statusFilter, setter: setStatusFilter, placeholder: 'All Status', options: ['active', 'suspended', 'banned', 'pending'] },
          ].map((f, i) => (
            <select
              key={i}
              value={f.value}
              onChange={(e) => { f.setter(e.target.value); setPage(1); }}
              className="flex-1 px-3 py-2 bg-white border border-gray-200 rounded-xl text-[11px] font-semibold text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 transition-all capitalize"
            >
              <option value="">{f.placeholder}</option>
              {f.options.map((o) => <option key={o} value={o} className="capitalize">{o}</option>)}
            </select>
          ))}
        </div>
      </div>

      {/* ── Results ── */}
      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchUsers} />
      ) : users.length === 0 ? (
        <EmptyState title="No users found" description="Try different search criteria." />
      ) : (
        <>
          <div className="flex items-center justify-between">
            <p className="text-[11px] text-gray-400 font-medium">
              Showing <span className="font-bold text-gray-600">{users.length}</span> of <span className="font-bold text-indigo-500">{total}</span>
            </p>
          </div>

          <div className="space-y-2">
            {users.map((u, i) => {
              const sc = STATUS_COLORS[u.status] || STATUS_COLORS.active;
              return (
                <motion.div
                  key={u._id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="bg-white rounded-2xl border border-gray-100 hover:border-indigo-100 p-4 transition-all hover:shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    {/* Avatar */}
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${avatarGrad(u.name)} flex items-center justify-center text-sm font-bold text-white shrink-0 shadow-sm`}>
                      {u.name?.charAt(0)?.toUpperCase()}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-sm font-bold text-gray-800 truncate">{u.name}</p>
                        <RoleBadge role={u.role} />
                      </div>
                      <p className="text-[10px] text-gray-400 truncate">{u.email}</p>
                    </div>

                    {/* Status pill */}
                    <div className={`${sc.bg} px-2 py-0.5 rounded-lg flex items-center gap-1 shrink-0`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                      <span className={`text-[10px] font-bold capitalize ${sc.text}`}>{u.status}</span>
                    </div>
                  </div>

                  {/* Actions row */}
                  <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-50">
                    <select
                      defaultValue={u.role}
                      onChange={(e) => handleAction(u._id, 'changeRole', { role: e.target.value })}
                      className="px-2.5 py-1.5 text-[10px] bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200 font-bold text-gray-600 capitalize"
                    >
                      <option value="student">Student</option>
                      <option value="faculty">Faculty</option>
                      <option value="admin">Admin</option>
                    </select>
                    <div className="flex-1" />
                    {u.status === 'active' && (
                      <>
                        <motion.button
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setConfirm({ userId: u._id, action: 'suspend', name: u.name })}
                          className="px-3 py-1.5 text-[10px] font-bold text-amber-600 bg-amber-50 hover:bg-amber-100 rounded-lg transition-colors"
                        >
                          Suspend
                        </motion.button>
                        <motion.button
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setConfirm({ userId: u._id, action: 'ban', name: u.name })}
                          className="px-3 py-1.5 text-[10px] font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors"
                        >
                          Ban
                        </motion.button>
                      </>
                    )}
                    {(u.status === 'suspended' || u.status === 'banned') && (
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleAction(u._id, 'reactivate')}
                        className="px-3 py-1.5 text-[10px] font-bold text-emerald-600 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors"
                      >
                        Reactivate
                      </motion.button>
                    )}
                  </div>
                </motion.div>
              );
            })}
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
          title={`${confirm.action === 'ban' ? 'Ban' : 'Suspend'} ${confirm.name}?`}
          message={`Are you sure you want to ${confirm.action} this user?`}
          confirmText={confirm.action === 'ban' ? 'Ban User' : 'Suspend'}
          destructive
          onConfirm={() => handleAction(confirm.userId, confirm.action)}
          onCancel={() => setConfirm(null)}
        />
      )}
    </motion.div>
  );
}
