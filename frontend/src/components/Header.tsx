import { useState, useEffect, useRef } from 'react';
import { Bell, Search, User, Settings, LogOut, ChevronDown, CheckCircle2, Clock } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import api, { type Product } from '../api/client';
import { motion, AnimatePresence } from 'framer-motion';

interface NotificationItem {
  id: number;
  title: string;
  message: string;
  type: 'critical' | 'warning' | 'info';
  time: string;
}

function buildNotifications(items: Product[]): NotificationItem[] {
  return items.slice(0, 8).map((p) => ({
    id: p.id,
    title: p.status === 'Critical' ? 'Critical Stock Alert' : 'Low Stock Alert',
    message: `${p.name} — only ${p.stock} units left (min: ${p.reorder_level})`,
    type: p.status === 'Critical' ? 'critical' : 'warning',
    time: 'Just now',
  }));
}

interface HeaderProps {
  onLogout: () => void;
}

export default function Header({ onLogout }: HeaderProps) {
  const navigate = useNavigate();

  // Notification state
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [notifLoading, setNotifLoading] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  // Profile dropdown state
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  // Global search state
  const [searchVal, setSearchVal] = useState('');

  // Clock state
  const [currentTime, setCurrentTime] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Fetch low-stock items when notification panel opens
  useEffect(() => {
    if (!notifOpen) return;
    setNotifLoading(true);
    api.inventory
      .lowStock()
      .then((items) => setNotifications(buildNotifications(items)))
      .catch(() => setNotifications([]))
      .finally(() => setNotifLoading(false));
  }, [notifOpen]);

  const unreadCount = notifications.length;

  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchVal.trim()) {
      navigate(`/inventory?search=${encodeURIComponent(searchVal.trim())}`);
      setSearchVal('');
    }
  };

  return (
    <header className="h-[74px] px-8 flex items-center justify-between bg-white/90 backdrop-blur-xl border border-[#c8d8e4]/70 sticky top-5 z-20 mx-8 mt-5 rounded-2xl shadow-sm">
      {/* Global Search */}
      <div className="relative w-[380px] md:w-[420px] group">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <Search className="h-4 w-4 text-slate-400 group-focus-within:text-[#2b6777] transition-colors" />
        </div>
        <input
          type="text"
          value={searchVal}
          onChange={(e) => setSearchVal(e.target.value)}
          onKeyDown={handleSearch}
          placeholder="Search inventory, purchase orders..."
          className="block w-full pl-11 pr-14 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2b6777]/20 focus:border-[#2b6777] transition-all duration-200"
        />
        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
          <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
            ↵ Enter
          </span>
        </div>
      </div>

      <div className="flex items-center gap-5">
        {/* Clock */}
        <div className="hidden lg:flex items-center gap-2 text-xs font-mono font-semibold text-[#2b6777] bg-[#c8d8e4]/30 px-3.5 py-2 rounded-xl border border-[#c8d8e4]">
          <Clock className="w-3.5 h-3.5 text-[#2b6777]" />
          <span>{currentTime || '00:00:00'}</span>
        </div>

        {/* ── Notification Bell ─────────────────────────────────────────── */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setNotifOpen((v) => !v)}
            className="relative p-2.5 text-slate-500 hover:text-[#2b6777] transition-all rounded-xl hover:bg-slate-100"
            title="Notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] bg-rose-500 rounded-full border-2 border-white flex items-center justify-center text-white text-[10px] font-bold px-1">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
            {unreadCount === 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 bg-[#52ab98] rounded-full border-2 border-white" />
            )}
          </button>

          {/* Notification Dropdown */}
          <AnimatePresence>
            {notifOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 top-full mt-3 w-96 bg-white rounded-2xl shadow-xl border border-[#c8d8e4] z-50 overflow-hidden origin-top-right"
              >
                <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                  <div>
                    <h3 className="font-bold text-[#2b6777] text-sm">Notifications</h3>
                    <p className="text-xs font-medium text-slate-500 mt-0.5">
                      {unreadCount > 0 ? `${unreadCount} low-stock alerts` : 'All inventory levels healthy'}
                    </p>
                  </div>
                  {unreadCount > 0 && (
                    <span className="bg-rose-50 text-rose-600 border border-rose-100 text-[11px] font-bold px-2.5 py-0.5 rounded-lg">
                      {unreadCount} Low
                    </span>
                  )}
                </div>

                <div className="max-h-[340px] overflow-y-auto">
                  {notifLoading ? (
                    <div className="p-5 space-y-3">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="h-14 bg-slate-100 rounded-xl animate-pulse" />
                      ))}
                    </div>
                  ) : notifications.length === 0 ? (
                    <div className="p-8 text-center flex flex-col items-center">
                      <div className="w-12 h-12 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center justify-center mb-3">
                        <CheckCircle2 className="w-6 h-6 text-[#52ab98]" />
                      </div>
                      <p className="text-xs font-bold text-slate-800">All Stocked Up</p>
                      <p className="text-[11px] font-medium text-slate-500 mt-0.5">No low-stock alerts right now.</p>
                    </div>
                  ) : (
                    notifications.map((n) => (
                      <Link
                        key={n.id}
                        to="/inventory"
                        onClick={() => setNotifOpen(false)}
                        className="flex items-start gap-3.5 p-4 hover:bg-slate-50 transition-colors border-b border-slate-100 last:border-0 group"
                      >
                        <div
                          className={`w-9 h-9 rounded-xl flex-shrink-0 flex items-center justify-center mt-0.5 ${
                            n.type === 'critical'
                              ? 'bg-rose-50 text-rose-500 border border-rose-100'
                              : 'bg-amber-50 text-amber-500 border border-amber-100'
                          }`}
                        >
                          <Bell className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0 pt-0.5">
                          <p className="text-xs font-bold text-slate-800 group-hover:text-[#2b6777] transition-colors">
                            {n.title}
                          </p>
                          <p className="text-xs font-medium text-slate-500 mt-0.5 leading-relaxed truncate">{n.message}</p>
                          <span className="text-[10px] font-semibold text-slate-400 mt-1 block uppercase tracking-wider">{n.time}</span>
                        </div>
                      </Link>
                    ))
                  )}
                </div>

                <div className="p-3 border-t border-slate-100 bg-slate-50">
                  <Link
                    to="/inventory?filter=low"
                    onClick={() => setNotifOpen(false)}
                    className="w-full flex items-center justify-center text-xs font-bold text-[#2b6777] hover:text-[#52ab98] py-1.5 hover:bg-[#c8d8e4]/30 rounded-xl transition-colors"
                  >
                    View low-stock items →
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="h-7 w-px bg-slate-200" />

        {/* ── Profile Dropdown ──────────────────────────────────────────── */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setProfileOpen((v) => !v)}
            className="flex items-center gap-3 cursor-pointer group rounded-xl p-1 hover:bg-slate-100 transition-colors"
          >
            <div className="w-9 h-9 rounded-xl bg-[#2b6777] flex items-center justify-center text-white shadow-sm transition-all">
              <User className="w-4 h-4 text-white" />
            </div>
            <div className="hidden md:block text-left pr-1">
              <p className="text-xs font-bold text-slate-800 leading-none">Store Manager</p>
              <p className="text-[11px] font-medium text-[#52ab98] font-bold mt-1">Admin</p>
            </div>
            <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${profileOpen ? 'rotate-180 text-[#2b6777]' : ''}`} />
          </button>

          {/* Profile Menu */}
          <AnimatePresence>
            {profileOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 top-full mt-3 w-56 bg-white rounded-2xl shadow-xl border border-[#c8d8e4] z-50 py-2 origin-top-right"
              >
                <div className="px-4 py-3 border-b border-slate-100 mb-2 bg-slate-50">
                  <p className="text-xs font-bold text-[#2b6777]">Store Manager</p>
                  <p className="text-[11px] font-medium text-slate-500 truncate mt-0.5">manager@store.com</p>
                </div>

                <Link
                  to="/settings"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-3 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-[#2b6777] transition-colors mx-2 rounded-xl"
                >
                  <Settings className="w-4 h-4 text-slate-400" />
                  Account Settings
                </Link>

                <div className="h-px bg-slate-100 my-2 mx-4" />

                <button
                  onClick={() => {
                    setProfileOpen(false);
                    onLogout();
                  }}
                  className="w-[calc(100%-16px)] flex items-center gap-3 px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors mx-2 rounded-xl"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
