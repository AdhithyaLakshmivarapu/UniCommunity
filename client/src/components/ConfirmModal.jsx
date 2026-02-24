import { motion } from 'framer-motion';

export default function ConfirmModal({ title, message, confirmText, onConfirm, onCancel, destructive }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className="glass-strong rounded-2xl p-6 w-full max-w-sm shadow-2xl"
        style={{ boxShadow: '0 24px 48px rgba(0, 0, 0, 0.12), 0 0 0 1px rgba(99, 102, 241, 0.08)' }}
      >
        <h3 className="text-sm font-bold tracking-tight mb-2 text-gray-900">{title || 'Confirm'}</h3>
        <p className="text-sm text-gray-500 leading-relaxed mb-6">{message}</p>
        <div className="flex gap-3">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={onCancel}
            className="flex-1 py-2.5 border border-gray-200 text-sm rounded-xl text-gray-500 hover:text-gray-900 hover:border-gray-300 transition-all font-medium"
          >
            Cancel
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={onConfirm}
            className={`flex-1 py-2.5 text-white text-sm rounded-xl font-semibold shadow-lg transition-shadow ${destructive
                ? 'bg-gradient-to-r from-rose-500 to-pink-500'
                : 'bg-gradient-to-r from-indigo-500 to-violet-500'
              }`}
            style={destructive
              ? { boxShadow: '0 4px 14px rgba(244, 63, 94, 0.3)' }
              : { boxShadow: '0 4px 14px rgba(99, 102, 241, 0.3)' }
            }
          >
            {confirmText || 'Confirm'}
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
