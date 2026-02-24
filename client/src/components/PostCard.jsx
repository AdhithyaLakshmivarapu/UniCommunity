import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const FORUM_ACCENT = {
  'Academic Q&A': { bg: 'from-blue-500 to-indigo-500', light: 'from-blue-50 to-indigo-50', text: 'text-white', dot: 'bg-blue-400' },
  'Campus Life': { bg: 'from-emerald-500 to-teal-500', light: 'from-emerald-50 to-teal-50', text: 'text-white', dot: 'bg-emerald-400' },
  'Career & Industry': { bg: 'from-violet-500 to-purple-500', light: 'from-violet-50 to-purple-50', text: 'text-white', dot: 'bg-violet-400' },
};
const getAccent = (name) => FORUM_ACCENT[name] || { bg: 'from-gray-400 to-slate-500', light: 'from-gray-50 to-slate-50', text: 'text-white', dot: 'bg-gray-400' };

export default function PostCard({ post }) {
  const forumName = post.forumId?.name || 'Unknown';
  const accent = getAccent(forumName);
  const timeAgo = post.createdAt
    ? new Date(post.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    : '';

  return (
    <Link to={`/posts/${post._id}`} className="block mb-3">
      <motion.div
        whileHover={{ y: -3, scale: 1.01 }}
        whileTap={{ scale: 0.98 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="glass-strong rounded-2xl p-4 card-glow relative overflow-hidden"
      >
        {/* Gradient accent bar */}
        <div className={`absolute top-0 left-0 w-1 h-full bg-gradient-to-b ${accent.bg} rounded-l-2xl`} />

        {/* Top: badge + timestamp */}
        <div className="flex items-center justify-between mb-2.5 pl-2">
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-gradient-to-r ${accent.bg} ${accent.text} shadow-sm`}>
            {forumName}
          </span>
          <span className="text-xs text-gray-400">{timeAgo}</span>
        </div>

        {/* Middle: title + description */}
        <div className="pl-2">
          <h3 className="text-sm font-bold text-gray-900 leading-snug tracking-tight line-clamp-2">
            {post.title}
          </h3>
          <p className="text-sm text-gray-500 mt-1.5 leading-relaxed line-clamp-2">{post.content}</p>
        </div>

        {/* Bottom: answers, upvotes, author */}
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100/50 pl-2">
          <div className="flex items-center gap-3 text-xs text-gray-400">
            <span className="flex items-center gap-1">
              <svg className="w-3.5 h-3.5 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
              <span className="font-medium">{post.answerCount ?? 0}</span>
            </span>
            {post.hasVerified && (
              <span className="inline-flex items-center gap-0.5 text-emerald-500 font-bold">
                <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                Verified
              </span>
            )}
            {post.aiSummary && (
              <span className="px-1.5 py-0.5 rounded-md bg-gradient-to-r from-indigo-100 to-violet-100 text-indigo-600 font-bold text-[10px]">AI</span>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-400 to-violet-400 flex items-center justify-center text-[10px] font-bold text-white shadow-sm">
              {post.authorId?.name?.charAt(0)?.toUpperCase() || '?'}
            </div>
            <span className="text-xs text-gray-500 font-medium">{post.authorId?.name || 'Unknown'}</span>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}
