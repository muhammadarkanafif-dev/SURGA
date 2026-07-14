import React, { useContext } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getUploadUrl } from '../utils/mediaUrl';
import { ThemeContext } from '../context/ThemeContext';
import { LanguageContext } from '../context/LanguageContext';
import {
  LayoutDashboard,
  MessageSquare,
  BarChart3,
  Map,
  Users,
  ShieldAlert,
  Settings,
  LogOut,
  Sun,
  Moon,
  Globe,
  X
} from 'lucide-react';

export const Sidebar = ({ role, isOpen, setIsOpen }) => {
  const { logout, user } = useAuth();
  const { isDark, toggleTheme } = useContext(ThemeContext);
  const { locale, changeLanguage, t } = useContext(LanguageContext);
  const navigate = useNavigate();

  const isSuperAdmin = role === 'superadmin';

  // Daftar menu berdasarkan role
  const adminMenuItems = [
    { name: t('dashboard'), path: '/admin/dashboard', icon: LayoutDashboard },
    { name: t('manageComplaints'), path: '/admin/pengaduan', icon: MessageSquare },
    { name: t('statistics'), path: '/admin/statistik', icon: BarChart3 },
    { name: t('adminMap'), path: '/admin/peta', icon: Map },
  ];

  const superAdminMenuItems = [
    { name: t('dashboard'), path: '/superadmin/dashboard', icon: LayoutDashboard },
    { name: t('accountMgmt'), path: '/superadmin/akun', icon: Users },
    { name: t('auditLogs'), path: '/superadmin/audit', icon: ShieldAlert },
    { name: t('sysConfig'), path: '/superadmin/konfigurasi', icon: Settings },
    { name: t('globalStats'), path: '/superadmin/statistik', icon: BarChart3 },
  ];

  const menuItems = isSuperAdmin ? superAdminMenuItems : adminMenuItems;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <aside
      className={`fixed top-0 left-0 z-40 h-screen w-64 border-r transition-all duration-300 flex flex-col justify-between p-5 bg-bg-card
        ${isSuperAdmin ? 'border-purple-200 dark:border-purple-950/40 ring-1 ring-purple-100 dark:ring-purple-950/20' : 'border-border-custom'}
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}
    >
      <div className="relative">
        {/* Mobile Close Button */}
        <button
          onClick={() => setIsOpen(false)}
          className="absolute -right-2 -top-2 p-2 text-text-muted hover:text-text-main lg:hidden"
        >
          <X size={20} />
        </button>
        {/* Header Logo */}
        <div className="flex items-center gap-2 mb-8 px-2">
          <span className={`text-2xl font-bold font-display tracking-tight ${isSuperAdmin ? 'text-purple-600 dark:text-purple-400' : 'text-primary'}`}>
            📣 SURGA
          </span>
          <span className="rounded-full bg-bg-app px-2 py-0.5 text-[10px] font-bold text-text-muted uppercase">
            {isSuperAdmin ? 'S-Admin' : 'Admin'}
          </span>
        </div>

        {/* Sidebar Nav Links */}
        <nav className="space-y-1.5">
          {menuItems.map((item, idx) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={idx}
                to={item.path}
                className={({ isActive }) => `
                  flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold transition-all duration-200
                  ${isActive
                    ? isSuperAdmin
                      ? 'bg-purple-50 dark:bg-purple-950/30 text-purple-600 dark:text-purple-400 border-l-4 border-purple-600'
                      : 'bg-primary-light text-primary border-l-4 border-primary'
                    : 'text-text-muted hover:bg-bg-app hover:text-text-main'
                  }
                `}
              >
                <Icon className="h-5 w-5" />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Utilities & Logout */}
      <div className="space-y-4 pt-6 border-t border-border-custom">
        {/* Quick Settings & Theme */}
        <div className="flex items-center justify-around bg-bg-app rounded-lg py-2">
          {/* Toggle Language */}
          <button
            onClick={() => changeLanguage(locale === 'id' ? 'en' : 'id')}
            className="p-1.5 rounded-full hover:bg-bg-card-muted transition-colors"
            title="Switch Language"
          >
            <Globe className="h-4.5 w-4.5 text-text-muted" />
          </button>

          {/* Toggle Dark Mode */}
          <button
            onClick={toggleTheme}
            className="p-1.5 rounded-full hover:bg-bg-card-muted transition-colors"
            title="Toggle Dark Mode"
          >
            {isDark ? (
              <Sun className="h-4.5 w-4.5 text-yellow-500" />
            ) : (
              <Moon className="h-4.5 w-4.5 text-slate-700" />
            )}
          </button>
        </div>

        {/* User Info & Logout */}
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-2">
            <div className={`flex h-8 w-8 items-center justify-center rounded-full text-white font-bold overflow-hidden
              ${isSuperAdmin ? 'bg-purple-600' : 'bg-primary'}
            `}>
              {user?.avatar ? (
                <img
                  key={user.avatar}
                  src={getUploadUrl(user.avatar)}
                  alt="Avatar"
                  className="h-full w-full object-cover"
                />
              ) : (
                user?.name ? user.name.charAt(0).toUpperCase() : 'A'
              )}
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-text-main truncate max-w-[100px]">
                {user?.name || 'Petugas'}
              </span>
              <span className="text-[10px] text-text-muted capitalize">
                {role}
              </span>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="rounded-full p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
            title={t('logout')}
          >
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </div>
    </aside>
  );
};
export default Sidebar;
