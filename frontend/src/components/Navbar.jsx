import React, { useContext, useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getUploadUrl } from '../utils/mediaUrl';
import { useNotifications } from '../context/NotificationContext';
import { ThemeContext } from '../context/ThemeContext';
import { LanguageContext } from '../context/LanguageContext';
import {
  Bell,
  User,
  LogOut,
  Menu,
  X,
  ChevronDown,
  Sun,
  Moon,
  Globe,
  LayoutDashboard,
  FileText,
  Settings
} from 'lucide-react';

export const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const { isDark, toggleTheme } = useContext(ThemeContext);
  const { locale, changeLanguage, t } = useContext(LanguageContext);

  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isLandingPage = location.pathname === '/';

  // Navigation Links based on Auth State (According to Section 3 Table)
  const navLinks = isAuthenticated && user?.role === 'warga'
    ? [
      { name: t('dashboard'), path: '/dashboard' },
      { name: t('publicReports'), path: '/laporan' },
      { name: t('distributionMap'), path: '/peta' },
      { name: 'Laporan Saya', path: '/laporan/saya' },
    ]
    : [
      { name: 'Beranda', path: '/' },
      { name: t('publicReports'), path: '/laporan' },
      { name: t('distributionMap'), path: '/peta' },
      { name: 'Tentang', path: '/tentang' },
    ];

  return (
    <nav
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 h-16 flex items-center ${isScrolled || !isLandingPage
        ? 'bg-bg-card shadow-md border-b border-border-custom'
        : 'bg-transparent'
        }`}
    >
      <div className="container mx-auto px-6 flex items-center justify-between">
        {/* Left: Logo */}
        <Link to="/" className="flex items-center gap-2 group shrink-0">
          <div className="flex flex-col">
            <span className={`text-xl font-black font-display tracking-tight transition-colors ${isScrolled || !isLandingPage ? 'text-text-main' : 'text-white'
              }`}>
              SURGA
            </span>
            <span className={`text-[10px] font-bold uppercase tracking-tighter -mt-1 opacity-70 transition-colors ${isScrolled || !isLandingPage ? 'text-text-muted' : 'text-white'
              }`}>
              {t('appSubtitle')}
            </span>
          </div>
        </Link>

        {/* Center: Desktop Nav Links (Section 3 rule: "Tengah") */}
        <div className="hidden lg:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`text-sm font-bold transition-all relative py-2 ${location.pathname === link.path
                ? (isScrolled || !isLandingPage ? 'text-primary' : 'text-[#56DFCF]')
                : (isScrolled || !isLandingPage
                  ? 'text-text-muted hover:text-text-main'
                  : 'text-white/70 hover:text-white'
                )
                }`}
            >
              {link.name}
              {location.pathname === link.path && (
                <span className="absolute bottom-0 left-0 w-full h-0.5 bg-[#2DB8A8] rounded-full"></span>
              )}
            </Link>
          ))}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          {/* Theme Toggle (Restored) */}
          <button
            onClick={toggleTheme}
            className={`p-2 rounded-lg transition-colors ${isScrolled || !isLandingPage
              ? 'hover:bg-bg-app text-text-muted'
              : 'hover:bg-white/10 text-white'
              }`}
            title="Toggle Theme"
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* Language Toggle (Restored) */}
          <button
            onClick={() => changeLanguage(locale === 'id' ? 'en' : 'id')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-widest transition-colors ${isScrolled || !isLandingPage
              ? 'bg-bg-app text-text-muted hover:bg-bg-card-muted'
              : 'bg-white/10 text-white hover:bg-white/20'
              }`}
          >
            <Globe size={14} /> {locale}
          </button>

          {/* Auth Section */}
          <div className="h-6 w-[1px] bg-border-custom mx-1 hidden sm:block"></div>

          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              {/* Notifications (Section 3 Rule) */}
              <Link
                to="/notifikasi"
                className={`relative p-2 rounded-lg transition-colors ${isScrolled || !isLandingPage
                  ? 'hover:bg-[#F5F7FA] dark:hover:bg-[#16213E] text-[#475569] dark:text-[#E2E8F0]'
                  : 'hover:bg-white/10 text-white'
                  }`}
              >
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-bg-card animate-pulse"></span>
                )}
              </Link>

              {/* Profile Dropdown (Section 3 Rule) */}
              <div className="relative">
                <button
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className="flex items-center gap-2 p-1 pl-3 rounded-full border border-border-custom bg-bg-card hover:shadow-md transition-all group"
                >
                  <span className="text-xs font-bold text-text-main hidden md:block">{user?.name}</span>
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-black text-sm border-2 border-primary overflow-hidden">
                    {user?.avatar ? (
                      <img
                        key={user.avatar}
                        src={getUploadUrl(user.avatar)}
                        alt="Avatar"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      user?.name?.charAt(0).toUpperCase()
                    )}
                  </div>
                  <ChevronDown size={14} className={`text-text-muted transition-transform ${isProfileOpen ? 'rotate-180' : ''}`} />
                </button>

                {isProfileOpen && (
                  <>
                    <div className="fixed inset-0 z-0" onClick={() => setIsProfileOpen(false)}></div>
                    <div className="absolute right-0 mt-2 w-52 bg-bg-card rounded-2xl shadow-xl border border-border-custom overflow-hidden py-2 animate-fade-in z-10">
                      <div className="px-4 py-3 border-b border-border-custom mb-1">
                        <p className="text-[10px] font-black text-text-muted uppercase tracking-widest leading-none mb-1">Signed in as</p>
                        <p className="text-xs font-black text-text-main truncate">{user?.email}</p>
                      </div>
                      <Link
                        to={user?.role === 'admin' ? '/admin/dashboard' : user?.role === 'superadmin' ? '/superadmin/dashboard' : '/dashboard'}
                        className="flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-text-muted hover:bg-bg-app transition-colors"
                      >
                        <LayoutDashboard size={16} className="text-primary" /> {t('dashboard')}
                      </Link>
                      {user?.role === 'warga' && (
                        <Link to="/laporan/saya" className="flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-text-muted hover:bg-bg-app transition-colors">
                          <FileText size={16} className="text-primary" /> Laporan Saya
                        </Link>
                      )}
                      <Link to="/profil" className="flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-text-muted hover:bg-bg-app transition-colors">
                        <Settings size={16} className="text-primary" /> {t('profile')}
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors border-t border-border-custom mt-1"
                      >
                        <LogOut size={16} /> {t('logout')}
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className={`text-sm font-black px-4 py-2 transition-colors ${isScrolled || !isLandingPage
                  ? 'text-[#475569] dark:text-white hover:text-[#1A1A2E]'
                  : 'text-white/80 hover:text-white'
                  }`}
              >
                {t('login')}
              </Link>
              <Link
                to="/laporan/buat"
                className="hidden md:flex items-center gap-2 px-6 py-2.5 bg-btn-solid-bg hover:bg-btn-solid-hover text-btn-solid-text text-xs font-black rounded-xl transition-all shadow-teal transform active:scale-95"
              >
                {t('reportNow')}
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            className="lg:hidden p-2 rounded-lg"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? (
              <X size={24} className={isScrolled || !isLandingPage ? 'text-[#1A1A2E] dark:text-white' : 'text-white'} />
            ) : (
              <Menu size={24} className={isScrolled || !isLandingPage ? 'text-[#1A1A2E] dark:text-white' : 'text-white'} />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed top-16 left-0 w-full h-screen bg-white dark:bg-[#1A1A2E] z-40 py-10 px-8 animate-fade-in">
          <div className="flex flex-col gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-2xl font-black text-[#1A1A2E] dark:text-white hover:text-[#2DB8A8]"
              >
                {link.name}
              </Link>
            ))}

            <div className="h-[1px] bg-slate-100 dark:bg-slate-800 my-4"></div>

            {!isAuthenticated && (
              <div className="flex flex-col gap-4">
                <Link
                  to="/login"
                  className="text-xl font-bold text-[#475569] dark:text-[#E2E8F0]"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {t('login')}
                </Link>
                <Link
                  to="/laporan/buat"
                  className="flex items-center justify-center gap-2 px-6 py-4 bg-btn-solid-bg text-btn-solid-text font-black rounded-2xl shadow-teal"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {t('reportNow')}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;

