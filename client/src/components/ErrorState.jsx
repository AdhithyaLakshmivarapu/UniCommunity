import { motion } from 'framer-motion';

export default function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-rose-100 via-pink-100 to-red-100 flex items-center justify-center mb-5">
        <svg className="w-8 h-8 text-rose-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
        </svg>
      </div>
      <p className="text-sm font-semibold text-gray-800">Something went wrong</p>
      <p className="text-xs text-gray-400 mt-1.5">{message || 'An unexpected error occurred'}</p>
      {onRetry && (
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={onRetry}
          className="mt-5 px-5 py-2.5 text-xs font-medium text-white rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 shadow-lg hover:shadow-xl transition-shadow"
          style={{ boxShadow: '0 4px 14px rgba(244, 63, 94, 0.3)' }}
        >
          Try Again
        </motion.button>
      )}
    </div>
  );
}
