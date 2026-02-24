import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [errorCode, setErrorCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setErrorCode('');
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/');
    } catch (err) {
      setError(err.message);
      setErrorCode(err.errorCode || '');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4" style={{ background: 'linear-gradient(135deg, #eef2ff 0%, #faf5ff 35%, #ecfdf5 70%, #f0f9ff 100%)' }}>
      {/* Decorative blobs */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none overflow-hidden -z-10">
        <div className="absolute top-[-10%] right-[-5%] w-72 h-72 rounded-full bg-gradient-to-br from-indigo-300/30 to-violet-300/30 blur-3xl" />
        <div className="absolute bottom-[-10%] left-[-5%] w-80 h-80 rounded-full bg-gradient-to-br from-emerald-300/20 to-teal-300/20 blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="w-full max-w-sm"
      >
        {/* Logo area */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center shadow-xl" style={{ boxShadow: '0 8px 30px rgba(99, 102, 241, 0.35)' }}>
            <span className="text-white text-xl font-black">U</span>
          </div>
          <h1 className="text-2xl font-extrabold text-gradient tracking-tight">UNI Community</h1>
          <p className="text-xs text-gray-400 mt-1">Sign in to continue</p>
        </div>

        <div className="glass-strong rounded-2xl p-6 shadow-xl" style={{ boxShadow: '0 24px 48px rgba(0, 0, 0, 0.08)' }}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5">Email</label>
              <input
                type="email"
                placeholder="you@university.edu"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5">Password</label>
              <input
                type="password"
                placeholder="••••••••"
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all"
              />
            </div>
            {error && (
              <div className={`text-sm rounded-xl px-3 py-2.5 ${errorCode === 'ACCOUNT_PENDING'
                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                : 'bg-rose-50 text-rose-600 border border-rose-200'
                }`}>
                {errorCode === 'ACCOUNT_PENDING' && (
                  <span className="block text-xs font-bold mb-0.5">⏳ Pending Approval</span>
                )}
                {error}
              </div>
            )}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-indigo-500 to-violet-500 text-white rounded-xl text-sm font-bold disabled:opacity-50 shadow-lg transition-shadow"
              style={{ boxShadow: '0 4px 14px rgba(99, 102, 241, 0.35)' }}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </motion.button>
          </form>
        </div>
        <p className="mt-6 text-sm text-gray-400 text-center">
          No account?{' '}
          <Link to="/register" className="text-indigo-500 font-bold hover:text-indigo-700 transition-colors">
            Register
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
