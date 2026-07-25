import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingCart, Settings, LogOut, BarChart2 } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: (string | undefined | null | false)[]) {
  return twMerge(clsx(inputs));
}

interface SidebarProps {
  onLogout: () => void;
}

export default function Sidebar({ onLogout }: SidebarProps) {
  const location = useLocation();

  const navItems = [
    { name: 'Dashboard',       path: '/dashboard', icon: LayoutDashboard },
    { name: 'Inventory',       path: '/inventory', icon: Package },
    { name: 'Purchase Orders', path: '/orders',    icon: ShoppingCart },
    { name: 'Analytics',       path: '/analytics', icon: BarChart2 },
  ];

  const isActive = (path: string) => location.pathname.startsWith(path);

  return (
    <aside className="w-64 bg-white/80 backdrop-blur-2xl border-r border-slate-200/50 shadow-[4px_0_24px_rgba(0,0,0,0.02)] h-screen fixed left-0 top-0 flex flex-col justify-between transition-all duration-300 z-20">
      <div className="p-6">
        {/* Logo */}
        <div className="flex items-center gap-3.5 mb-10 pl-2">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-primary-500/30 ring-4 ring-primary-50">
            AI
          </div>
          <div>
            <h1 className="text-slate-900 font-extrabold text-lg leading-tight tracking-tight">Auto Order</h1>
            <p className="text-primary-600 text-[11px] font-bold uppercase tracking-wider">Generator</p>
          </div>
        </div>

        {/* Main Nav */}
        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const active = isActive(item.path);
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  'flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-300 group relative overflow-hidden',
                  active
                    ? 'text-primary-700 bg-primary-50/80'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                )}
              >
                {active && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-8 bg-primary-600 rounded-r-full" />
                )}
                <Icon
                  className={cn(
                    'w-5 h-5 transition-transform duration-300',
                    active ? 'text-primary-600' : 'text-slate-400 group-hover:text-slate-600 group-hover:scale-110'
                  )}
                />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Nav */}
      <div className="p-6 border-t border-slate-200/50 bg-slate-50/30">
        <nav className="space-y-1.5">
          <Link
            to="/settings"
            className={cn(
              'flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-300 group relative overflow-hidden',
              isActive('/settings')
                ? 'text-primary-700 bg-primary-50/80'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
            )}
          >
            {isActive('/settings') && (
              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-8 bg-primary-600 rounded-r-full" />
            )}
            <Settings
              className={cn(
                'w-5 h-5 transition-transform duration-300',
                isActive('/settings') ? 'text-primary-600' : 'text-slate-400 group-hover:text-slate-600 group-hover:rotate-45'
              )}
            />
            Settings
          </Link>

          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold text-slate-500 hover:text-red-600 hover:bg-red-50 transition-all duration-300 group"
          >
            <LogOut className="w-5 h-5 text-slate-400 group-hover:text-red-500 transition-colors" />
            Logout
          </button>
        </nav>
      </div>
    </aside>
  );
}
