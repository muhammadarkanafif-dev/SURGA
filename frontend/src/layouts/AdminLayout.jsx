import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';

export const AdminLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);
  const location = useLocation();

  // Format pathname untuk title di Topbar
  const getPageTitle = () => {
    const path = location.pathname;
    if (path.includes('/admin/dashboard')) return 'Dasbor Admin';
    if (path.includes('/admin/pengaduan/')) return 'Detail Laporan';
    if (path.includes('/admin/pengaduan')) return 'Kelola Pengaduan';
    if (path.includes('/admin/statistik')) return 'Statistik Pengaduan';
    if (path.includes('/admin/peta')) return 'Peta Pengaduan Admin';
    return 'Admin Panel';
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

      {/* Sidebar - fixed left */}
      <Sidebar role="admin" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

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
export default AdminLayout;
