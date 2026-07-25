import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { LogOut } from 'lucide-react';

function LogoutModal({ onConfirm, onCancel }: { onConfirm: () => void; onCancel: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] w-full max-w-sm p-8 mx-4 animate-in zoom-in-95 duration-300">
        <div className="flex flex-col items-center text-center gap-5">
          <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center ring-8 ring-red-50/50">
            <LogOut className="w-8 h-8 text-red-500" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-900 tracking-tight">Sign out?</h3>
            <p className="text-sm text-slate-500 mt-2 leading-relaxed">
              You'll be securely signed out and returned to the login screen.
            </p>
          </div>
          <div className="flex gap-3 w-full pt-4">
            <button
              onClick={onCancel}
              className="flex-1 py-3 bg-white border-2 border-slate-100 text-slate-600 rounded-2xl text-sm font-semibold hover:bg-slate-50 hover:border-slate-200 transition-all duration-200"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              className="flex-1 py-3 bg-red-500 text-white rounded-2xl text-sm font-semibold hover:bg-red-600 hover:shadow-lg hover:shadow-red-500/20 active:scale-[0.98] transition-all duration-200"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AppLayout() {
  const navigate = useNavigate();
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const handleLogout = () => setShowLogoutModal(true);

  const confirmLogout = () => {
    setShowLogoutModal(false);
    // Clear any session state
    localStorage.removeItem('token');
    sessionStorage.clear();
    // Redirect to login
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100/50 flex">
      {/* Decorative background blurs */}
      <div className="fixed top-[-20%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary-500/5 blur-[120px] pointer-events-none" />
      <div className="fixed bottom-[-20%] right-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-500/5 blur-[120px] pointer-events-none" />

      {showLogoutModal && (
        <LogoutModal
          onConfirm={confirmLogout}
          onCancel={() => setShowLogoutModal(false)}
        />
      )}

      <Sidebar onLogout={handleLogout} />

      <div className="flex-1 ml-64 flex flex-col overflow-hidden relative z-10">
        <Header onLogout={handleLogout} />
        <main className="flex-1 p-8 overflow-y-auto overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
