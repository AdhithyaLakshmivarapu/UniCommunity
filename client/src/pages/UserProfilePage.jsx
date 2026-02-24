import { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { profileApi } from '../services/api';
import RoleBadge from '../components/RoleBadge';
import LoadingState from '../components/LoadingState';
import ErrorState from '../components/ErrorState';
import EmptyState from '../components/EmptyState';

function AnimatedCounter({ value, duration = 600 }) {
  const [display, setDisplay] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    if (value === 0) { setDisplay(0); return; }
    let start = 0;
    const step = Math.ceil(value / (duration / 16));
    const timer = setInterval(() => {
      start += step;
      if (start >= value) { setDisplay(value); clearInterval(timer); }
      else { setDisplay(start); }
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

export default function UserProfilePage() {
  const { userId } = useParams();
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState('posts');
  const [tabData, setTabData] = useState([]);
  const [tabLoading, setTabLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    profileApi.getStats(userId)
      .then((res) => { setProfile(res.data.user); setStats(res.data.stats); })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    setTabLoading(true);
    const fetcher = tab === 'posts' ? profileApi.getPosts(userId, { page: 1, limit: 20 }) : profileApi.getAnswers(userId, { page: 1, limit: 20 });
    fetcher.then((res) => setTabData(res.data.posts || res.data.answers || [])).catch(() => setTabData([])).finally(() => setTabLoading(false));
  }, [userId, tab]);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} />;
  if (!profile) return null;

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
      <div className="glass-strong rounded-2xl overflow-hidden shadow-lg mb-5" style={{ boxShadow: '0 8px 30px rgba(0, 0, 0, 0.06)' }}>
        {/* Gradient header */}
        <div className="h-20 bg-gradient-to-r from-indigo-500 via-violet-500 to-purple-500 relative">
          <div className="absolute -bottom-8 left-1/2 -translate-x-1/2">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-400 to-violet-400 flex items-center justify-center text-xl font-black text-white shadow-xl border-4 border-white" style={{ boxShadow: '0 8px 30px rgba(99, 102, 241, 0.3)' }}>
              {profile.name?.charAt(0)?.toUpperCase()}
            </div>
          </div>
        </div>

        <div className="p-6 pt-12">
          <div className="flex flex-col items-center text-center">
            <p className="text-sm font-bold flex items-center gap-2">
              {profile.name}
              <RoleBadge role={profile.role} />
            </p>
            <p className="text-xs text-gray-400 mt-0.5 font-medium">
              Joined {new Date(profile.createdAt).toLocaleDateString()}
            </p>
          </div>

          {stats && (
            <div className="grid grid-cols-4 gap-2 mt-5">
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
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-4">
        {['posts', 'answers'].map((t) => (
          <motion.button
            key={t}
            layout
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-xs rounded-xl capitalize font-bold transition-all duration-300 ${tab === t
              ? 'bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow-lg'
              : 'glass text-gray-500 hover:text-indigo-500'
              }`}
            style={tab === t ? { boxShadow: '0 4px 14px rgba(99, 102, 241, 0.25)' } : {}}
          >
            {t}
          </motion.button>
        ))}
      </div>

      {tabLoading ? (
        <LoadingState />
      ) : tabData.length === 0 ? (
        <EmptyState title={`No ${tab} yet`} />
      ) : (
        tabData.map((item) => (
          <Link
            key={item._id}
            to={tab === 'posts' ? `/posts/${item._id}` : `/posts/${item.postId?._id || item.postId}`}
            className="block glass-strong rounded-2xl p-4 mb-3 card-glow transition-all"
          >
            <p className="text-sm font-bold text-gray-800 line-clamp-2 tracking-tight">
              {tab === 'posts' ? item.title : item.content}
            </p>
            <div className="flex items-center gap-2 mt-2 text-[10px] text-gray-400">
              {tab === 'posts' && <span className="font-medium">{item.answerCount ?? 0} answers</span>}
              {tab === 'posts' && <span className="font-medium">{item.forumId?.name}</span>}
              {tab === 'answers' && item.postId?.title && <span className="font-medium">on: {item.postId.title}</span>}
              {item.isVerified && (
                <span className="text-emerald-500 font-bold flex items-center gap-0.5">
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  Verified
                </span>
              )}
            </div>
          </Link>
        ))
      )}
    </motion.div>
  );
}
