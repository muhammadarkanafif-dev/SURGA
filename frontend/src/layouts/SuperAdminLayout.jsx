import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';

export const SuperAdminLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);
  const location = useLocation();

  // Format pathname untuk title di Topbar
  const getPageTitle = () => {
    const path = location.pathname;
    if (path.includes('/superadmin/dashboard')) return 'Dasbor Super Admin';
    if (path.includes('/superadmin/akun')) return 'Manajemen Akun Pengguna';
    if (path.includes('/superadmin/audit')) return 'Audit Log Sistem';
    if (path.includes('/superadmin/konfigurasi')) return 'Konfigurasi & Parameter Sistem';
    if (path.includes('/superadmin/statistik')) return 'Analisis Statistik Global';
    return 'Super Admin Panel';
  };

  return (
    <div className="min-h-screen bg-bg-app text-text-main transition-colors duration-300 relative">
      {/* Overlay for mobile when sidebar is open */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar Super Admin dengan role superadmin (akan memicu aksen ungu) */}
      <Sidebar role="superadmin" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      {/* Main Content Area - shifted right by 64px (width of sidebar) on large screens */}
      <div className="lg:pl-64 flex flex-col min-h-screen">
        <Topbar title={getPageTitle()} onMenuClick={() => setIsSidebarOpen(true)} />
        <main className="flex-1 p-6 md:p-8 animate-slide-up">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
export default SuperAdminLayout;
