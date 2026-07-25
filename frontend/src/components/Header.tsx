import { useState, useEffect, useRef } from 'react';
import { Bell, Search, User, Settings, LogOut, ChevronDown, CheckCircle2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import api, { type Product } from '../api/client';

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

  // ── Notification state ────────────────────────────────────────────────────
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [notifLoading, setNotifLoading] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  // ── Profile dropdown state ────────────────────────────────────────────────
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  // ── Global search state ───────────────────────────────────────────────────
  const [searchVal, setSearchVal] = useState('');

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
    <header className="h-[76px] px-8 flex items-center justify-between glass-card sticky top-6 z-10 mx-8 mt-6 rounded-2xl">
      {/* Global Search */}
      <div className="relative w-[400px] group">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <Search className="h-4 w-4 text-slate-400 group-focus-within:text-primary-500 transition-colors" />
        </div>
        <input
          type="text"
          value={searchVal}
          onChange={(e) => setSearchVal(e.target.value)}
          onKeyDown={handleSearch}
          placeholder="Search inventory, orders... (Enter)"
          className="block w-full pl-11 pr-4 py-2.5 bg-slate-100/50 hover:bg-slate-100/80 border border-transparent rounded-xl text-sm font-medium placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all duration-300"
        />
      </div>

      <div className="flex items-center gap-5">
        {/* ── Notification Bell ─────────────────────────────────────────── */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setNotifOpen((v) => !v)}
            className="relative p-2.5 text-slate-400 hover:text-primary-600 transition-all duration-300 rounded-xl hover:bg-primary-50"
            title="Notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 min-w-[20px] h-[20px] bg-red-500 rounded-full border-2 border-white shadow-sm flex items-center justify-center text-white text-[10px] font-bold px-1">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
            {unreadCount === 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 bg-slate-300 rounded-full border-2 border-white" />
            )}
          </button>

          {/* Notification Dropdown */}
          {notifOpen && (
            <div className="absolute right-0 top-full mt-3 w-96 bg-white/90 backdrop-blur-xl rounded-2xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.15)] border border-white z-50 overflow-hidden animate-in fade-in slide-in-from-top-4 duration-300 origin-top-right">
              <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-white/50">
                <div>
                  <h3 className="font-bold text-slate-900">Notifications</h3>
                  <p className="text-xs font-medium text-slate-500 mt-0.5">
                    {unreadCount > 0 ? `${unreadCount} low-stock alerts` : "You're all caught up"}
                  </p>
                </div>
                {unreadCount > 0 && (
                  <span className="bg-red-50 text-red-600 text-[11px] font-bold px-2.5 py-1 rounded-lg">
                    {unreadCount} New
                  </span>
                )}
              </div>

              <div className="max-h-[360px] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200">
                {notifLoading ? (
                  <div className="p-6 space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="h-16 bg-slate-100/60 rounded-xl animate-pulse" />
                    ))}
                  </div>
                ) : notifications.length === 0 ? (
                  <div className="p-10 text-center flex flex-col items-center">
                    <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center mb-4 ring-8 ring-emerald-50/50">
                      <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                    </div>
                    <p className="text-sm font-bold text-slate-900">All stocked up!</p>
                    <p className="text-xs font-medium text-slate-500 mt-1">No low-stock alerts right now.</p>
                  </div>
                ) : (
                  notifications.map((n) => (
                    <Link
                      key={n.id}
                      to="/inventory"
                      onClick={() => setNotifOpen(false)}
                      className="flex items-start gap-4 p-4 hover:bg-slate-50/80 transition-colors border-b border-slate-50 last:border-0 group"
                    >
                      <div
                        className={`w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center mt-0.5 ${
                          n.type === 'critical' ? 'bg-red-50 text-red-500 group-hover:bg-red-100' : 'bg-amber-50 text-amber-500 group-hover:bg-amber-100'
                        } transition-colors`}
                      >
                         <Bell className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0 pt-0.5">
                        <p className="text-sm font-bold text-slate-800">{n.title}</p>
                        <p className="text-xs font-medium text-slate-500 mt-1 leading-relaxed truncate">{n.message}</p>
                        <span className="text-[10px] font-semibold text-slate-400 mt-2 block uppercase tracking-wider">{n.time}</span>
                      </div>
                    </Link>
                  ))
                )}
              </div>

              <div className="p-3 border-t border-slate-100 bg-slate-50/80">
                <Link
                  to="/inventory?filter=low"
                  onClick={() => setNotifOpen(false)}
                  className="w-full flex items-center justify-center text-xs font-bold text-primary-600 hover:text-primary-700 py-2 hover:bg-primary-50 rounded-lg transition-colors"
                >
                  View all low-stock items →
                </Link>
              </div>
            </div>
          )}
        </div>

        <div className="h-8 w-px bg-slate-200/60" />

        {/* ── Profile Dropdown ──────────────────────────────────────────── */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setProfileOpen((v) => !v)}
            className="flex items-center gap-3 cursor-pointer group rounded-xl p-1.5 hover:bg-slate-100/80 transition-colors"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white shadow-md shadow-primary-500/20 ring-2 ring-transparent group-hover:ring-primary-100 transition-all">
              <User className="w-4 h-4" />
            </div>
            <div className="hidden md:block text-left pr-1">
              <p className="text-sm font-bold text-slate-900 leading-none">Store Manager</p>
              <p className="text-xs font-semibold text-slate-500 mt-1">Admin</p>
            </div>
            <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-300 ${profileOpen ? 'rotate-180' : ''}`} />
          </button>

          {/* Profile Dropdown Menu */}
          {profileOpen && (
            <div className="absolute right-0 top-full mt-3 w-56 bg-white/90 backdrop-blur-xl rounded-2xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.15)] border border-white z-50 py-2 animate-in fade-in slide-in-from-top-4 duration-300 origin-top-right">
              <div className="px-4 py-3 border-b border-slate-100 mb-2">
                <p className="text-sm font-bold text-slate-900">Store Manager</p>
                <p className="text-xs font-medium text-slate-500 truncate">manager@store.com</p>
              </div>
              
              <Link
                to="/settings"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-3 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors mx-2 rounded-xl"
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
                className="w-[calc(100%-16px)] flex items-center gap-3 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors mx-2 rounded-xl"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
