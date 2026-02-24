import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { profileApi } from '../services/api';
import RoleBadge from '../components/RoleBadge';
import LoadingState from '../components/LoadingState';

function AnimatedCounter({ value, duration = 600 }) {
  const [display, setDisplay] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    if (value === 0) { setDisplay(0); return; }
    let start = 0;
    const step = Math.ceil(value / (duration / 16));
    const timer = setInterval(() => {
      start += step;
      if (start >= value) {
        setDisplay(value);
        clearInterval(timer);
      } else {
        setDisplay(start);
      }
    }, 16);
    return () => clearInterval(timer);
  }, [value, duration]);

  return <span ref={ref}>{display}</span>;
}

const STAT_GRADIENTS = [
  'from-indigo-500 to-violet-500',
  'from-cyan-500 to-blue-500',
  'from-emerald-500 to-teal-500',
  'from-amber-500 to-orange-500',
];

const STAT_GLOWS = [
  'rgba(99, 102, 241, 0.15)',
  'rgba(6, 182, 212, 0.15)',
  'rgba(16, 185, 129, 0.15)',
  'rgba(245, 158, 11, 0.15)',
];

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?._id) {
      profileApi
        .getStats(user._id)
        .then((res) => setStats(res.data.stats))
        .catch(() => { })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <h1 className="text-lg font-extrabold text-gradient tracking-tight mb-6">Profile</h1>

      <div className="glass-strong rounded-2xl overflow-hidden shadow-lg" style={{ boxShadow: '0 8px 30px rgba(0, 0, 0, 0.06)' }}>
        {/* Gradient header */}
        <div className="h-20 bg-gradient-to-r from-indigo-500 via-violet-500 to-purple-500 relative">
          <div className="absolute -bottom-8 left-1/2 -translate-x-1/2">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-400 to-violet-400 flex items-center justify-center text-xl font-black text-white shadow-xl border-4 border-white" style={{ boxShadow: '0 8px 30px rgba(99, 102, 241, 0.3)' }}>
              {user.name?.charAt(0)?.toUpperCase()}
            </div>
          </div>
        </div>

        <div className="p-6 pt-12">
          {/* Info */}
          <div className="flex flex-col items-center text-center mb-6">
            <p className="text-sm font-bold flex items-center gap-2">
              {user.name}
              <RoleBadge role={user.role} />
            </p>
            <p className="text-xs text-gray-400 mt-0.5">{user.email}</p>
          </div>

          {/* Details */}
          <div className="space-y-3 mb-6">
            <div className="flex items-center justify-between py-2 border-b border-gray-100/50">
              <span className="text-xs text-gray-400 font-medium">Status</span>
              <span className="text-xs font-bold capitalize px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-600">{user.status}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-gray-100/50">
              <span className="text-xs text-gray-400 font-medium">Joined</span>
              <span className="text-sm font-semibold">
                {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
              </span>
            </div>
          </div>

          {/* Stats */}
          {loading ? (
            <LoadingState message="Loading stats..." />
          ) : stats ? (
            <div className="grid grid-cols-4 gap-2">
              {[
                { label: 'Posts', value: stats.postsCount },
                { label: 'Answers', value: stats.answersCount },
                { label: 'Verified', value: stats.verifiedCount },
                { label: 'Picks', value: stats.communityPickCount },
              ].map((s, i) => (
                <div key={s.label} className="text-center py-3 rounded-xl" style={{ background: STAT_GLOWS[i] }}>
                  <p className={`text-lg font-black bg-gradient-to-r ${STAT_GRADIENTS[i]} bg-clip-text`} style={{ WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    <AnimatedCounter value={s.value} />
                  </p>
                  <p className="text-[10px] text-gray-500 mt-0.5 font-semibold">{s.label}</p>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2 mt-4">
        <Link
          to={`/users/${user._id}`}
          className="flex-1 py-2.5 text-center text-xs font-bold glass rounded-2xl hover:shadow-md transition-all text-indigo-500"
        >
          View Public Profile
        </Link>
        <Link
          to="/archive"
          className="flex-1 py-2.5 text-center text-xs font-bold glass rounded-2xl hover:shadow-md transition-all text-emerald-500"
        >
          📦 Archive
        </Link>
      </div>

      <motion.button
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.97 }}
        onClick={handleLogout}
        className="w-full mt-4 py-3 text-sm rounded-2xl text-rose-500 font-bold glass hover:shadow-md transition-all"
      >
        Sign Out
      </motion.button>
    </motion.div>
  );
}
