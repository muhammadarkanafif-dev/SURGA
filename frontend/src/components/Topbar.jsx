import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { getUploadUrl } from '../utils/mediaUrl';
import { Wifi, Radio, Menu } from 'lucide-react';
import { NotificationBell } from './NotificationBell';

export const Topbar = ({ title, onMenuClick }) => {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-30 w-full glass border-b border-border-custom px-6 py-4 flex items-center justify-between transition-all duration-300">
      {/* Left Area: Title & Mobile Toggle */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="p-2 -ml-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-text-muted lg:hidden"
        >
          <Menu size={20} />
        </button>
        <div>
          <h1 className="text-xl font-bold font-display text-text-main flex items-center gap-2">
            {title || 'Dashboard'}
          </h1>
          <p className="text-xs text-text-muted hidden sm:block">
            Sistem Pengaduan Warga &bull; Panel Manajemen
          </p>
        </div>
      </div>

      {/* Utilities */}
      <div className="flex items-center gap-4">
        {/* Realtime Active Indicator */}
        <div className="flex items-center gap-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/20 px-3 py-1 border border-emerald-200 dark:border-emerald-900/30">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 tracking-wide uppercase">
            Realtime
          </span>
        </div>

        {/* User Card */}
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-full overflow-hidden bg-primary-light flex items-center justify-center border border-border-custom shadow-sm">
            {user?.avatar ? (
              <img
                key={user.avatar}
                src={getUploadUrl(user.avatar)}
                alt="Avatar"
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-primary font-black text-sm">
                {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </span>
            )}
          </div>
          <div className="hidden text-right md:block">
            <p className="text-xs font-black text-text-main leading-tight">{user?.name}</p>
            <p className="text-[10px] font-bold text-text-muted capitalize">{user?.role}</p>
          </div>
          <div className="h-8 w-px bg-border-custom hidden md:block"></div>

          {/* Notification Bell */}
          <NotificationBell />
        </div>
      </div>
    </header>
  );
};
export default Topbar;
