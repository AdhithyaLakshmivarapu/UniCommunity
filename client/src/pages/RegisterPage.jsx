import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [pendingMessage, setPendingMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setPendingMessage('');
    setLoading(true);
    try {
      const result = await register(form.name, form.email, form.password, form.role);
      if (result?.pending) {
        setPendingMessage(
          result.message || 'Faculty account created! Awaiting admin approval before you can sign in.'
        );
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (pendingMessage) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen px-4" style={{ background: 'linear-gradient(135deg, #eef2ff 0%, #faf5ff 35%, #ecfdf5 70%, #f0f9ff 100%)' }}>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-sm text-center"
        >
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-400 flex items-center justify-center shadow-xl animate-float" style={{ boxShadow: '0 8px 30px rgba(245, 158, 11, 0.3)' }}>
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h1 className="text-lg font-extrabold text-gradient tracking-tight mb-2">Awaiting Approval</h1>
          <p className="text-sm text-gray-500 leading-relaxed mb-6">{pendingMessage}</p>
          <Link
            to="/login"
            className="inline-block px-6 py-2.5 bg-gradient-to-r from-indigo-500 to-violet-500 text-white rounded-xl text-sm font-bold shadow-lg"
            style={{ boxShadow: '0 4px 14px rgba(99, 102, 241, 0.3)' }}
          >
            Back to Sign In
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4" style={{ background: 'linear-gradient(135deg, #eef2ff 0%, #faf5ff 35%, #ecfdf5 70%, #f0f9ff 100%)' }}>
      {/* Decorative blobs */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none overflow-hidden -z-10">
        <div className="absolute top-[-10%] left-[-5%] w-72 h-72 rounded-full bg-gradient-to-br from-violet-300/30 to-purple-300/30 blur-3xl" />
        <div className="absolute bottom-[-10%] right-[-5%] w-80 h-80 rounded-full bg-gradient-to-br from-cyan-300/20 to-blue-300/20 blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="w-full max-w-sm"
      >
        <div className="text-center mb-8">
          <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center shadow-xl" style={{ boxShadow: '0 8px 30px rgba(139, 92, 246, 0.35)' }}>
            <span className="text-white text-xl font-black">+</span>
          </div>
          <h1 className="text-2xl font-extrabold text-gradient tracking-tight">Create Account</h1>
          <p className="text-xs text-gray-400 mt-1">Join the community</p>
        </div>

        <div className="glass-strong rounded-2xl p-6 shadow-xl" style={{ boxShadow: '0 24px 48px rgba(0, 0, 0, 0.08)' }}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5">Full Name</label>
              <input
                type="text"
                placeholder="John Doe"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all"
              />
            </div>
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
                placeholder="Min 8 characters"
                required
                minLength={8}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all"
              />
            </div>

            {/* Role selection */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-2">I am a:</label>
              <div className="grid grid-cols-2 gap-3">
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  type="button"
                  onClick={() => setForm({ ...form, role: 'student' })}
                  className={`py-3 rounded-xl border text-sm font-bold transition-all duration-300 ${form.role === 'student'
                    ? 'bg-gradient-to-r from-indigo-500 to-blue-500 text-white border-transparent shadow-lg'
                    : 'glass text-gray-600 border-gray-200 hover:border-indigo-300'
                    }`}
                  style={form.role === 'student' ? { boxShadow: '0 4px 14px rgba(99, 102, 241, 0.3)' } : {}}
                >
                  <span className="block text-lg mb-0.5">🎓</span>
                  Student
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  type="button"
                  onClick={() => setForm({ ...form, role: 'faculty' })}
                  className={`py-3 rounded-xl border text-sm font-bold transition-all duration-300 ${form.role === 'faculty'
                    ? 'bg-gradient-to-r from-violet-500 to-purple-500 text-white border-transparent shadow-lg'
                    : 'glass text-gray-600 border-gray-200 hover:border-violet-300'
                    }`}
                  style={form.role === 'faculty' ? { boxShadow: '0 4px 14px rgba(139, 92, 246, 0.3)' } : {}}
                >
                  <span className="block text-lg mb-0.5">👨‍🏫</span>
                  Faculty
                </motion.button>
              </div>
              {form.role === 'faculty' && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-xs text-amber-600 mt-2 bg-amber-50 rounded-xl px-3 py-2.5 border border-amber-200 font-medium"
                >
                  ⏳ Faculty accounts require admin approval before you can sign in.
                </motion.p>
              )}
            </div>

            {error && <p className="text-rose-500 text-sm bg-rose-50 rounded-xl px-3 py-2 border border-rose-200 font-medium">{error}</p>}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-indigo-500 to-violet-500 text-white rounded-xl text-sm font-bold disabled:opacity-50 shadow-lg transition-shadow"
              style={{ boxShadow: '0 4px 14px rgba(99, 102, 241, 0.35)' }}
            >
              {loading ? 'Creating...' : 'Register'}
            </motion.button>
          </form>
        </div>
        <p className="mt-6 text-sm text-gray-400 text-center">
          Already have an account?{' '}
          <Link to="/login" className="text-indigo-500 font-bold hover:text-indigo-700 transition-colors">
            Sign In
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
