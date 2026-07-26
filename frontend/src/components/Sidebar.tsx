import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingCart, Settings, LogOut, BarChart2, Cpu } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { motion } from 'framer-motion';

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
    <aside className="w-64 bg-[#2b6777] text-white shadow-xl h-screen fixed left-0 top-0 flex flex-col justify-between transition-all duration-300 z-30 overflow-hidden">
      <div className="p-6 relative z-10">
        {/* Brand Logo */}
        <div className="flex items-center gap-3.5 mb-8 pl-1 cursor-pointer">
          <div className="w-10 h-10 rounded-xl bg-[#52ab98] flex items-center justify-center text-white font-black text-lg shadow-md border border-white/20">
            <Cpu className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-white font-extrabold text-base leading-tight tracking-tight">
              Auto Order
            </h1>
            <p className="text-[#c8d8e4] text-[11px] font-semibold uppercase tracking-wider">
              AI Generator
            </p>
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
                  'flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 group relative overflow-hidden',
                  active
                    ? 'text-[#2b6777] bg-white font-bold shadow-md'
                    : 'text-[#c8d8e4] hover:text-white hover:bg-white/10'
                )}
              >
                {active && (
                  <motion.div
                    layoutId="activeNavIndicator"
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-6 bg-[#52ab98] rounded-r-full"
                    transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                  />
                )}
                <Icon
                  className={cn(
                    'w-5 h-5 transition-transform duration-200',
                    active ? 'text-[#2b6777]' : 'text-[#c8d8e4] group-hover:text-white group-hover:scale-105'
                  )}
                />
                <span className="tracking-wide">{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Nav */}
      <div className="p-6 border-t border-white/10 bg-[#245866] relative z-10">
        <nav className="space-y-1.5">
          <Link
            to="/settings"
            className={cn(
              'flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 group relative overflow-hidden',
              isActive('/settings')
                ? 'text-[#2b6777] bg-white font-bold shadow-md'
                : 'text-[#c8d8e4] hover:text-white hover:bg-white/10'
            )}
          >
            {isActive('/settings') && (
              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-6 bg-[#52ab98] rounded-r-full" />
            )}
            <Settings
              className={cn(
                'w-5 h-5 transition-transform duration-200',
                isActive('/settings') ? 'text-[#2b6777]' : 'text-[#c8d8e4] group-hover:text-white group-hover:rotate-45'
              )}
            />
            Settings
          </Link>

          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold text-[#c8d8e4] hover:text-rose-200 hover:bg-rose-500/20 transition-all duration-200 group"
          >
            <LogOut className="w-5 h-5 text-[#c8d8e4] group-hover:text-rose-200 transition-colors" />
            Logout
          </button>
        </nav>
      </div>
    </aside>
  );
}
