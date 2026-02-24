import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { voteApi, answerApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import RoleBadge from './RoleBadge';
import ReportModal from './ReportModal';

export default function AnswerCard({
  answer,
  isCommunityPick,
  onUpdate,
  onReply,
  depth = 0,
  children,
}) {
  const { user } = useAuth();
  const [voting, setVoting] = useState(false);
  const [voted, setVoted] = useState(false);
  const [localCount, setLocalCount] = useState(answer.upvoteCount);
  const [showReport, setShowReport] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editContent, setEditContent] = useState(answer.content);
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [verifyError, setVerifyError] = useState('');

  const canVerify =
    user && (user.role === 'faculty' || user.role === 'admin') &&
    answer.authorId?._id !== user._id;

  const isOwnAnswer = user && answer.authorId?._id === user._id;

  // Check initial vote state
  useEffect(() => {
    if (!user || isOwnAnswer) return;
    voteApi.check(answer._id)
      .then((res) => {
        setVoted(res.data?.voted ?? false);
      })
      .catch(() => { });
  }, [answer._id, user?._id]);

  // Sync upvoteCount from props when answer updates
  useEffect(() => {
    setLocalCount(answer.upvoteCount);
  }, [answer.upvoteCount]);

  const handleVote = async () => {
    if (voting) return;
    setVoting(true);
    try {
      if (voted) {
        await voteApi.remove(answer._id);
        setVoted(false);
        setLocalCount((c) => c - 1);
      } else {
        await voteApi.cast(answer._id);
        setVoted(true);
        setLocalCount((c) => c + 1);
      }
    } catch {
      // silently handled
    } finally {
      setVoting(false);
    }
  };

  const handleVerify = async () => {
    setVerifyError('');
    try {
      await answerApi.verify(answer._id, 'general');
      onUpdate?.();
    } catch (err) {
      setVerifyError(err.message || 'Verification failed');
    }
  };

  const handleUnverify = async () => {
    setVerifyError('');
    try {
      await answerApi.unverify(answer._id);
      onUpdate?.();
    } catch (err) {
      setVerifyError(err.message || 'Unverification failed');
    }
  };

  const handleEdit = async () => {
    if (!editContent.trim() || editContent.trim().length < 10) return;
    setEditSubmitting(true);
    try {
      await answerApi.edit(answer._id, { content: editContent.trim() });
      setEditing(false);
      onUpdate?.();
    } catch {
      // error handled
    } finally {
      setEditSubmitting(false);
    }
  };

  const getBorderStyle = () => {
    if (answer.isVerified) return { borderColor: 'rgba(16, 185, 129, 0.3)', boxShadow: '0 0 20px rgba(16, 185, 129, 0.08)' };
    if (isCommunityPick) return { borderColor: 'rgba(245, 158, 11, 0.3)', boxShadow: '0 0 20px rgba(245, 158, 11, 0.08)' };
    return {};
  };

  const maxDepth = 4;
  const indentClass = depth > 0 ? 'ml-4 sm:ml-6' : '';

  return (
    <div className={indentClass}>
      <div
        className="glass-strong rounded-2xl p-5 mb-3 relative overflow-hidden transition-all duration-300"
        style={getBorderStyle()}
      >
        {/* Verified accent bar */}
        {answer.isVerified && (
          <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-emerald-400 to-teal-400 rounded-l-2xl" />
        )}
        {isCommunityPick && !answer.isVerified && (
          <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-amber-400 to-orange-400 rounded-l-2xl" />
        )}

        {answer.isVerified && (
          <div className="flex items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-sm" style={{ boxShadow: '0 2px 8px rgba(16, 185, 129, 0.3)' }}>
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
              Verified Answer
            </span>
          </div>
        )}
        {isCommunityPick && !answer.isVerified && (
          <div className="flex items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-gradient-to-r from-amber-400 to-orange-400 text-white shadow-sm" style={{ boxShadow: '0 2px 8px rgba(245, 158, 11, 0.3)' }}>
              ⭐ Community Pick
            </span>
          </div>
        )}

        {answer.parentId && depth === 0 && (
          <div className="text-[10px] text-gray-400 mb-2 italic">↳ reply</div>
        )}

        {editing ? (
          <div className="space-y-2">
            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              rows={3}
              className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 resize-none transition-all"
            />
            <div className="flex items-center gap-2">
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={handleEdit}
                disabled={editSubmitting || editContent.trim().length < 10}
                className="px-4 py-1.5 bg-gradient-to-r from-indigo-500 to-violet-500 text-white text-xs rounded-lg font-semibold disabled:opacity-50 shadow-md"
              >
                {editSubmitting ? 'Saving...' : 'Save'}
              </motion.button>
              <button
                onClick={() => { setEditing(false); setEditContent(answer.content); }}
                className="px-3 py-1.5 text-xs text-gray-500 hover:text-gray-700"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <p className="text-sm text-gray-700 leading-relaxed">{answer.content}</p>
        )}

        <div className="flex items-center justify-between mt-4">
          <div className="flex items-center gap-3">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={handleVote}
              disabled={voting || answer.authorId?._id === user?._id}
              className={`flex items-center gap-1.5 text-xs transition-all rounded-lg px-2 py-1 ${voted
                  ? 'text-indigo-600 font-bold bg-indigo-50'
                  : 'text-gray-400 hover:text-indigo-500 hover:bg-indigo-50/50'
                } disabled:opacity-30`}
            >
              <svg className="w-4 h-4" fill={voted ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
              </svg>
              {localCount}
            </motion.button>
            <span className="text-xs text-gray-400 flex items-center gap-1.5">
              <span className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-400 to-violet-400 flex items-center justify-center text-[10px] font-bold text-white shadow-sm">
                {answer.authorId?.name?.charAt(0)?.toUpperCase() || '?'}
              </span>
              <span className="font-medium text-gray-500">{answer.authorId?.name}</span>
              {answer.authorId?.role && <RoleBadge role={answer.authorId.role} />}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {isOwnAnswer && !editing && (
              <button
                onClick={() => setEditing(true)}
                className="text-xs text-gray-400 hover:text-indigo-500 transition-colors font-medium"
              >
                Edit
              </button>
            )}
            {user && !isOwnAnswer && depth < maxDepth && (
              <button
                onClick={() => onReply?.(answer._id)}
                className="text-xs text-gray-400 hover:text-indigo-500 transition-colors font-medium"
              >
                Reply
              </button>
            )}
            {!isOwnAnswer && user && (
              <button
                onClick={() => setShowReport(true)}
                className="text-xs text-gray-300 hover:text-rose-400 transition-colors"
                title="Report answer"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9" />
                </svg>
              </button>
            )}
            {canVerify && (
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={answer.isVerified ? handleUnverify : handleVerify}
                className={`text-xs px-3 py-1.5 rounded-lg font-semibold transition-all shadow-sm ${answer.isVerified
                    ? 'bg-gradient-to-r from-gray-100 to-gray-200 text-gray-600 hover:from-gray-200 hover:to-gray-300'
                    : 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:shadow-md'
                  }`}
                style={!answer.isVerified ? { boxShadow: '0 2px 8px rgba(16, 185, 129, 0.3)' } : {}}
              >
                {answer.isVerified ? 'Unverify' : '✓ Verify'}
              </motion.button>
            )}
          </div>
        </div>

        {/* Verify error message */}
        {verifyError && (
          <p className="text-xs text-rose-500 mt-2 font-medium">{verifyError}</p>
        )}

        {showReport && (
          <ReportModal
            targetType="answer"
            targetId={answer._id}
            onClose={() => setShowReport(false)}
          />
        )}
      </div>

      {/* Threaded replies */}
      {children}
    </div>
  );
}
