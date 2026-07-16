import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingCart, Settings, LogOut, TrendingUp, BarChart2 } from 'lucide-react';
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
    { name: 'Dashboard',       path: '/',          icon: LayoutDashboard },
    { name: 'Inventory',       path: '/inventory', icon: Package },
    { name: 'Purchase Orders', path: '/orders',    icon: ShoppingCart },
    { name: 'Analytics',       path: '/analytics', icon: BarChart2 },
  ];

  const isActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  return (
    <aside className="w-64 glass-dark h-screen fixed left-0 top-0 flex flex-col justify-between transition-all duration-300 z-20">
      <div className="p-6">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-blue-500 flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-blue-500/30">
            AI
          </div>
          <div>
            <h1 className="text-white font-bold text-lg leading-tight">Auto Order</h1>
            <p className="text-slate-400 text-xs font-medium">Generator</p>
          </div>
        </div>

        {/* Main Nav */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const active = isActive(item.path);
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  'flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 group relative overflow-hidden',
                  active
                    ? 'text-white bg-blue-600/10 border border-blue-500/20 shadow-[0_0_15px_rgba(59,130,246,0.1)]'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                )}
              >
                {active && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-blue-500 rounded-r-full shadow-[0_0_10px_rgba(59,130,246,0.8)]" />
                )}
                <Icon
                  className={cn(
                    'w-5 h-5',
                    active ? 'text-blue-500' : 'text-slate-500 group-hover:text-slate-300 transition-colors'
                  )}
                />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Nav */}
      <div className="p-6 border-t border-slate-800/50">
        <nav className="space-y-1">
          <Link
            to="/settings"
            className={cn(
              'flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 group relative overflow-hidden',
              isActive('/settings')
                ? 'text-white bg-blue-600/10 border border-blue-500/20 shadow-[0_0_15px_rgba(59,130,246,0.1)]'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
            )}
          >
            {isActive('/settings') && (
              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-blue-500 rounded-r-full shadow-[0_0_10px_rgba(59,130,246,0.8)]" />
            )}
            <Settings
              className={cn(
                'w-5 h-5',
                isActive('/settings') ? 'text-blue-500' : 'text-slate-500 group-hover:text-slate-300 transition-colors'
              )}
            />
            Settings
          </Link>

          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all group"
          >
            <LogOut className="w-5 h-5 text-slate-500 group-hover:text-red-400 transition-colors" />
            Logout
          </button>
        </nav>
      </div>
    </aside>
  );
}
