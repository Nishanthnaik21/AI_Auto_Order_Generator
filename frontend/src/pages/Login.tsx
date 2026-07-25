import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingCart, LogIn, AlertCircle } from 'lucide-react';
import { api } from '../api/client';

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
    } catch (err: any) {
      setError(err.message || 'Invalid username or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary-500/20 rounded-full blur-[100px] animate-pulse" style={{ animationDuration: '8s' }} />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-500/20 rounded-full blur-[120px] animate-pulse" style={{ animationDuration: '10s', animationDelay: '2s' }} />
        <div className="absolute top-[30%] right-[10%] w-[20%] h-[20%] bg-blue-500/10 rounded-full blur-[80px] animate-pulse" style={{ animationDuration: '6s', animationDelay: '1s' }} />
      </div>

      <div className="max-w-md w-full relative z-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-gradient-to-br from-primary-600 to-indigo-600 text-white rounded-[24px] flex items-center justify-center mx-auto mb-6 shadow-xl shadow-indigo-500/30 ring-4 ring-white/50 relative group">
            <div className="absolute inset-0 bg-white/20 rounded-[24px] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <ShoppingCart className="w-10 h-10 transform group-hover:scale-110 transition-transform duration-300" />
          </div>
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">AI Auto Order</h1>
          <p className="text-slate-500 font-medium mt-3 text-lg">Sign in to manage your inventory</p>
        </div>

        <div className="glass-card rounded-[32px] p-10 border border-white/60 shadow-[0_8px_30px_rgb(0,0,0,0.08)]">
          <form onSubmit={handleLogin} className="space-y-6">
            {error && (
              <div className="bg-rose-50/80 backdrop-blur-md text-rose-700 p-4 rounded-2xl text-sm font-bold flex items-center gap-3 border border-rose-200/50 shadow-sm animate-in fade-in zoom-in duration-300">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <p>{error}</p>
              </div>
            )}
            
            <div className="space-y-1.5">
              <label className="block text-sm font-extrabold text-slate-700 ml-1">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-5 py-4 bg-white/60 backdrop-blur-sm border border-slate-200/80 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary-500/20 focus:border-primary-500 transition-all text-base font-medium placeholder:text-slate-400 shadow-sm hover:bg-white/80"
                placeholder="Enter your username"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-extrabold text-slate-700 ml-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-5 py-4 bg-white/60 backdrop-blur-sm border border-slate-200/80 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary-500/20 focus:border-primary-500 transition-all text-base font-medium placeholder:text-slate-400 shadow-sm hover:bg-white/80"
                placeholder="••••••••"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-primary-600 to-indigo-600 hover:from-primary-500 hover:to-indigo-500 text-white font-extrabold py-4 rounded-2xl transition-all shadow-[0_8px_20px_rgba(99,102,241,0.3)] hover:shadow-[0_8px_25px_rgba(99,102,241,0.4)] hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none mt-4 text-lg"
            >
              {loading ? (
                <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  Sign In
                </>
              )}
            </button>
          </form>

          <div className="mt-8 text-center text-sm font-medium text-slate-500 bg-slate-50/50 py-3 px-4 rounded-xl border border-slate-100">
            Use <code className="font-bold text-primary-700 bg-primary-50 px-1.5 py-0.5 rounded">admin</code> / <code className="font-bold text-primary-700 bg-primary-50 px-1.5 py-0.5 rounded">admin</code> to test.
          </div>
        </div>
      </div>
    </div>
  );
}
