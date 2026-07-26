import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import CyberBackground from '../components/CyberBackground';
import { LogOut, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

function LogoutModal({ onConfirm, onCancel }: { onConfirm: () => void; onCancel: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        transition={{ duration: 0.2 }}
        className="bg-white border border-[#c8d8e4] rounded-2xl shadow-2xl w-full max-w-sm p-7 relative overflow-hidden"
      >
        <div className="flex flex-col items-center text-center gap-4">
          <div className="w-14 h-14 bg-rose-50 border border-rose-100 rounded-2xl flex items-center justify-center">
            <AlertCircle className="w-7 h-7 text-rose-500" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#2b6777] tracking-tight">Sign out of session?</h3>
            <p className="text-xs font-medium text-slate-500 mt-1.5 leading-relaxed">
              You will be signed out of the dashboard and returned to the login screen.
            </p>
          </div>
          <div className="flex gap-3 w-full pt-2">
            <button
              onClick={onCancel}
              className="flex-1 py-2.5 bg-slate-100 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-200 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              className="flex-1 py-2.5 bg-rose-600 text-white rounded-xl text-xs font-semibold hover:bg-rose-500 shadow-md active:scale-[0.98] transition-all flex items-center justify-center gap-1.5"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default function AppLayout() {
  const navigate = useNavigate();
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const handleLogout = () => setShowLogoutModal(true);

  const confirmLogout = () => {
    setShowLogoutModal(false);
    localStorage.removeItem('token');
    sessionStorage.clear();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#f2f2f2] text-slate-800 flex relative overflow-hidden">
      <CyberBackground />

      <AnimatePresence>
        {showLogoutModal && (
          <LogoutModal
            onConfirm={confirmLogout}
            onCancel={() => setShowLogoutModal(false)}
          />
        )}
      </AnimatePresence>

      <Sidebar onLogout={handleLogout} />

      <div className="flex-1 ml-64 flex flex-col min-h-screen overflow-hidden relative z-10">
        <Header onLogout={handleLogout} />
        <main className="flex-1 p-8 overflow-y-auto overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
