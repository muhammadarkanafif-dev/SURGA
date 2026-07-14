import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Layouts
import PublicLayout from '../layouts/PublicLayout';
import WargaLayout from '../layouts/WargaLayout';
import AdminLayout from '../layouts/AdminLayout';
import SuperAdminLayout from '../layouts/SuperAdminLayout';

// Guards
import RoleGuard from '../guards/RoleGuard';

// Pages
import LandingPage from '../pages/LandingPage';
import Login from '../pages/Login';
import Daftar from '../pages/Daftar';
import Tentang from '../pages/Tentang';

// Warga Pages
import WargaDashboard from '../pages/WargaDashboard';
import LaporanBuat from '../pages/LaporanBuat';
import LaporanDetail from '../pages/LaporanDetail';
import LaporanDaftar from '../pages/LaporanDaftar';
import LaporanSaya from '../pages/LaporanSaya';
import PetaSebaran from '../pages/PetaSebaran';
import Notifikasi from '../pages/Notifikasi';
import Profil from '../pages/Profil';

// Admin Pages
import AdminDashboard from '../pages/AdminDashboard';
import AdminPengaduan from '../pages/AdminPengaduan';
import AdminPengaduanDetail from '../pages/AdminPengaduanDetail';
import AdminStatistik from '../pages/AdminStatistik';
import AdminPeta from '../pages/AdminPeta';

// Super Admin Pages
import SuperAdminDashboard from '../pages/SuperAdminDashboard';
import SuperAdminAkun from '../pages/SuperAdminAkun';
import SuperAdminAudit from '../pages/SuperAdminAudit';
import SuperAdminKonfigurasi from '../pages/SuperAdminKonfigurasi';
import SuperAdminStatistik from '../pages/SuperAdminStatistik';

// Error Pages
import ForbiddenPage from '../pages/403';
import NotFoundPage from '../pages/404';

export const AppRoutes = () => {
  return (
    <Routes>
      {/* ======================================================== */}
      {/* 1. PUBLIC ROUTES (Navbar + Footer) */}
      {/* ======================================================== */}
      <Route element={<PublicLayout />}>
        {/* WEB-01 Landing Page */}
        <Route path="/" element={<LandingPage />} />

        {/* WEB-02 Login */}
        <Route path="/login" element={<Login />} />

        {/* WEB-03 Registrasi */}
        <Route path="/daftar" element={<Daftar />} />

        {/* WEB-07 Daftar Laporan Publik */}
        <Route path="/laporan" element={<LaporanDaftar />} />

        {/* WEB-06 Detail Laporan */}
        <Route path="/laporan/:id" element={<LaporanDetail />} />

        {/* WEB-08 Peta Sebaran */}
        <Route path="/peta" element={<PetaSebaran />} />

        {/* Tentang Kami */}
        <Route path="/tentang" element={<Tentang />} />

        {/* Error Pages */}
        <Route path="/403" element={<ForbiddenPage />} />
      </Route>

      {/* ======================================================== */}
      {/* 2. SHARED SECURE ROUTES (Navbar + Footer, All Roles) */}
      {/* ======================================================== */}
      <Route element={<RoleGuard allowedRoles={['warga', 'admin', 'superadmin']} />}>
        <Route element={<WargaLayout />}>
          {/* WEB-09 Notifikasi */}
          <Route path="/notifikasi" element={<Notifikasi />} />

          {/* WEB-10 Profil & Pengaturan */}
          <Route path="/profil" element={<Profil />} />
        </Route>
      </Route>

      {/* ======================================================== */}
      {/* 3. WARGA SPECIFIC ROUTES */}
      {/* ======================================================== */}
      <Route element={<RoleGuard allowedRoles={['warga']} />}>
        <Route element={<WargaLayout />}>
          {/* WEB-04 Dashboard Warga */}
          <Route path="/dashboard" element={<WargaDashboard />} />

          {/* WEB-05 Buat Laporan Baru */}
          <Route path="/laporan/buat" element={<LaporanBuat />} />

          {/* Laporan Saya */}
          <Route path="/laporan/saya" element={<LaporanSaya />} />
        </Route>
      </Route>

      {/* ======================================================== */}
      {/* 3. ADMIN SECURE ROUTES (Sidebar + Topbar, Admin Role) */}
      {/* ======================================================== */}
      <Route element={<RoleGuard allowedRoles={['admin']} />}>
        <Route element={<AdminLayout />}>
          {/* WEB-11 Dashboard Admin */}
          <Route path="/admin/dashboard" element={<AdminDashboard />} />

          {/* WEB-12 Kelola Pengaduan */}
          <Route path="/admin/pengaduan" element={<AdminPengaduan />} />

          {/* WEB-13 Detail Laporan (Admin) */}
          <Route path="/admin/pengaduan/:id" element={<AdminPengaduanDetail />} />

          {/* WEB-14 Statistik */}
          <Route path="/admin/statistik" element={<AdminStatistik />} />

          {/* WEB-15 Peta Pengaduan Admin */}
          <Route path="/admin/peta" element={<AdminPeta />} />
        </Route>
      </Route>

      {/* ======================================================== */}
      {/* 4. SUPER ADMIN SECURE ROUTES (Sidebar Purple + Topbar, Super Admin Role) */}
      {/* ======================================================== */}
      <Route element={<RoleGuard allowedRoles={['superadmin']} />}>
        <Route element={<SuperAdminLayout />}>
          {/* WEB-16 Dashboard Super Admin */}
          <Route path="/superadmin/dashboard" element={<SuperAdminDashboard />} />

          {/* WEB-17 Manajemen Akun */}
          <Route path="/superadmin/akun" element={<SuperAdminAkun />} />

          {/* WEB-18 Audit Log 🔒 */}
          <Route path="/superadmin/audit" element={<SuperAdminAudit />} />

          {/* WEB-19 Konfigurasi Sistem */}
          <Route path="/superadmin/konfigurasi" element={<SuperAdminKonfigurasi />} />

          {/* WEB-20 Statistik Global */}
          <Route path="/superadmin/statistik" element={<SuperAdminStatistik />} />
        </Route>
      </Route>

      {/* ======================================================== */}
      {/* 5. 404 NOT FOUND FALLBACK */}
      {/* ======================================================== */}
      <Route element={<PublicLayout />}>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
};
export default AppRoutes;
