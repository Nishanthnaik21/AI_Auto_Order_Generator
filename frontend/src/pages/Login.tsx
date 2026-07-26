import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Cpu, LogIn, AlertCircle, ShieldCheck } from 'lucide-react';
import { api } from '../api/client';
import CyberBackground from '../components/CyberBackground';
import { motion } from 'framer-motion';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await api.auth.login(username, password);
      localStorage.setItem('token', data.access_token);
      navigate('/dashboard');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Invalid username or password';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f2f2f2] text-slate-800 flex flex-col justify-center items-center p-4 relative overflow-hidden">
      <CyberBackground />

      <motion.div
        initial={{ opacity: 0, y: 15, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="max-w-md w-full relative z-10"
      >
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-[#2b6777] text-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xl border border-white/20">
            <Cpu className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-extrabold text-[#2b6777] tracking-tight">
            AI Auto Order
          </h1>
          <p className="text-slate-500 font-medium text-sm mt-1.5">
            Sign in to access your store inventory dashboard
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-2xl p-8 border border-[#c8d8e4] shadow-xl relative overflow-hidden">
          <form onSubmit={handleLogin} className="space-y-4 relative z-10">
            {error && (
              <div className="bg-rose-50 text-rose-600 p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2.5 border border-rose-200">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <p>{error}</p>
              </div>
            )}
            
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider ml-0.5">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#2b6777] transition-all text-sm font-medium text-slate-800 placeholder:text-slate-400"
                placeholder="Enter your username"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider ml-0.5">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#2b6777] transition-all text-sm font-medium text-slate-800 placeholder:text-slate-400"
                placeholder="••••••••"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#2b6777] hover:bg-[#245866] text-white font-bold py-3.5 rounded-xl transition-all shadow-md active:scale-[0.99] flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed mt-4 text-sm"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  Sign In
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center text-xs font-medium text-slate-600 bg-slate-50 py-2.5 px-3 rounded-xl border border-slate-200 flex items-center justify-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#2b6777]" />
            Test Credentials: <code className="font-mono text-[#2b6777] bg-[#c8d8e4]/30 px-1.5 py-0.5 rounded border border-[#c8d8e4]">admin</code> / <code className="font-mono text-[#2b6777] bg-[#c8d8e4]/30 px-1.5 py-0.5 rounded border border-[#c8d8e4]">admin</code>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
