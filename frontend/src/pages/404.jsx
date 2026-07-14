import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';

export const NotFoundPage = () => {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center p-6">
      <div className="rounded-full bg-slate-100 dark:bg-slate-800 p-6 mb-6 text-slate-500">
        <AlertCircle className="h-16 w-16" />
      </div>
      <h1 className="text-4xl font-extrabold font-display mb-2 text-text-main">404 - Halaman Tidak Ditemukan</h1>
      <p className="text-text-muted mb-8 max-w-md">Maaf, halaman yang Anda cari tidak ada atau telah dipindahkan ke lokasi lain.</p>
      <Link
        to="/"
        className="rounded-full bg-primary hover:bg-primary-hover px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all"
      >
        Kembali ke Beranda
      </Link>
    </div>
  );
};
export default NotFoundPage;
