import { useState } from 'react';
import { motion } from 'framer-motion';
import { reportApi } from '../services/api';

const REASONS = [
  'Spam or Advertising',
  'Harassment or Hate Speech',
  'Misinformation',
  'Inappropriate Content',
  'Off-topic',
  'Other',
];

const REASON_COLORS = [
  'from-rose-400 to-pink-400',
  'from-red-400 to-orange-400',
  'from-amber-400 to-yellow-400',
  'from-violet-400 to-purple-400',
  'from-cyan-400 to-blue-400',
  'from-gray-400 to-slate-400',
];

export default function ReportModal({ targetType, targetId, onClose }) {
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async () => {
    if (!reason) return;
    setSubmitting(true);
    try {
      await reportApi.create({ targetType, targetId, reason, details });
      setDone(true);
      setTimeout(onClose, 1200);
    } catch {
      // handled
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="glass-strong rounded-2xl p-6 w-full max-w-sm shadow-2xl"
        style={{ boxShadow: '0 24px 48px rgba(0, 0, 0, 0.12), 0 0 0 1px rgba(244, 63, 94, 0.08)' }}
      >
        {done ? (
          <div className="text-center py-6">
            <div className="w-12 h-12 rounded-full bg-gradient-to-r from-emerald-400 to-teal-400 flex items-center justify-center mx-auto mb-3 shadow-lg" style={{ boxShadow: '0 4px 14px rgba(16, 185, 129, 0.3)' }}>
              <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            </div>
            <p className="text-sm font-semibold text-gray-900">Report submitted</p>
            <p className="text-xs text-gray-400 mt-1">Thank you for helping keep the community safe.</p>
          </div>
        ) : (
          <>
            <h3 className="text-sm font-bold tracking-tight mb-1 text-gray-900">Report {targetType}</h3>
            <p className="text-xs text-gray-400 mb-4">Select a reason for your report</p>
            <div className="grid grid-cols-2 gap-2 mb-4">
              {REASONS.map((r, i) => (
                <motion.button
                  key={r}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setReason(r)}
                  className={`px-3 py-2 text-xs rounded-xl border transition-all font-medium ${reason === r
                      ? `bg-gradient-to-r ${REASON_COLORS[i]} text-white border-transparent shadow-md`
                      : 'border-gray-200 text-gray-500 hover:border-gray-300'
                    }`}
                >
                  {r}
                </motion.button>
              ))}
            </div>
            <textarea
              placeholder="Additional details (optional)..."
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              rows={2}
              className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 resize-none transition-all mb-4"
            />
            <div className="flex gap-3">
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={onClose}
                className="flex-1 py-2.5 border border-gray-200 text-sm rounded-xl text-gray-500 hover:text-gray-900 transition-colors font-medium"
              >
                Cancel
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={handleSubmit}
                disabled={!reason || submitting}
                className="flex-1 py-2.5 text-white text-sm rounded-xl font-semibold bg-gradient-to-r from-rose-500 to-pink-500 shadow-lg disabled:opacity-50 transition-opacity"
                style={{ boxShadow: '0 4px 14px rgba(244, 63, 94, 0.3)' }}
              >
                {submitting ? 'Submitting...' : 'Submit Report'}
              </motion.button>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}
