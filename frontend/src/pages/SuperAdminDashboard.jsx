import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Users, Activity, Settings, ArrowRight, Server, Database, Globe, RefreshCcw, LayoutDashboard, UserCheck, AlertTriangle } from 'lucide-react';
import axiosInstance from '../api/axiosInstance';
import socket from '../socket/socketClient';

export const SuperAdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      const response = await axiosInstance.get('/superadmin/stats');
      setData(response.data.data);
    } catch (error) {
      console.error('Error fetching superadmin data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();

    // Socket listeners for real-time updates
    const handleUpdate = () => {
      fetchDashboardData();
    };

    if (!socket.connected) socket.connect();
    socket.on('new_report', handleUpdate);
    socket.on('status_updated', handleUpdate);
    socket.on('new_comment', handleUpdate);

    return () => {
      socket.off('new_report', handleUpdate);
      socket.off('status_updated', handleUpdate);
      socket.off('new_comment', handleUpdate);
    };
  }, []);

  const systemStatus = [
    { label: "Server API", status: "Online", icon: Server, color: "text-purple-600 bg-purple-50 dark:bg-purple-950/20 border-purple-200 dark:border-purple-900/30" },
    { label: "Database MySQL", status: "Connected", icon: Database, color: "text-teal-600 bg-teal-50 dark:bg-teal-950/20 border-teal-200 dark:border-teal-900/30" },
    { label: "Socket.IO Engine", status: "Active Connection", icon: Globe, color: "text-blue-600 bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900/30" },
  ];

  return (
    <div className="space-y-8">
      {/* Super Admin Welcome Banner (Purple Accent) */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-700 p-8 text-white shadow-md">
        <div className="relative z-10 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-500/30 px-3 py-1 text-xs font-semibold text-purple-100 mb-6">
            🔒 Super Admin Panel Terproteksi
          </span>
          <h2 className="text-3xl font-extrabold font-display mb-2">Pusat Kontrol Sistem SURGA</h2>
          <p className="text-purple-100 text-sm leading-relaxed mb-6">
            Selamat datang di pusat konfigurasi sistem. Anda memiliki akses penuh ke manajemen akun petugas/warga, log aktivitas audit terenkripsi, parameter parameter sistem global, dan statistik performa platform.
          </p>
          <div className="flex gap-3">
            <Link
              to="/superadmin/akun"
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-purple-700 shadow-sm hover:shadow-md hover:bg-slate-50 transition-all"
            >
              Kelola Pengguna
            </Link>
            <Link
              to="/superadmin/konfigurasi"
              className="inline-flex items-center gap-2 rounded-full bg-purple-500/40 border border-purple-400/30 px-5 py-2.5 text-xs font-bold text-white hover:bg-purple-500/60 transition-all"
            >
              Konfigurasi Parameter
            </Link>
          </div>
        </div>
        <div className="absolute right-[-40px] top-[-40px] h-48 w-48 rounded-full bg-purple-400/20"></div>
        <div className="absolute right-[120px] bottom-[-60px] h-36 w-36 rounded-full bg-indigo-400/20"></div>
      </div>

      {/* System Status Row */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        {systemStatus.map((sys, idx) => {
          const Icon = sys.icon;
          return (
            <div key={idx} className={`rounded-xl border p-5 shadow-sm bg-bg-card flex items-center justify-between ${sys.color}`}>
              <div className="flex items-center gap-3">
                <div className="rounded-full p-2.5 bg-white dark:bg-slate-900 shadow-sm">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-text-main">{sys.label}</h4>
                  <p className="text-xs text-text-muted">Status: <span className="font-semibold">{sys.status}</span></p>
                </div>
              </div>
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 ring-4 ring-emerald-100 dark:ring-emerald-950/20 animate-pulse"></span>
            </div>
          );
        })}
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Pengguna', val: data?.users?.total_users || 0, icon: <Users size={20} />, color: 'text-purple-600' },
          { label: 'Total Laporan', val: data?.reports?.total_reports || 0, icon: <LayoutDashboard size={20} />, color: 'text-blue-600' },
          { label: 'Menunggu', val: data?.reports?.pending || 0, icon: <Activity size={20} />, color: 'text-amber-600' },
          { label: 'Ditandai Hoax', val: data?.reports?.hoax || 0, icon: <AlertTriangle size={20} />, color: 'text-rose-600' },
        ].map((stat, i) => (
          <div key={i} className="bg-bg-card p-6 rounded-[32px] border border-border-custom shadow-sm flex flex-col justify-between">
            <div className={`p-3 w-fit rounded-2xl ${stat.color} bg-bg-app border border-border-custom mb-4`}>
              {stat.icon}
            </div>
            <div className="flex items-end justify-between">
              <span className="text-3xl font-black text-text-main tracking-tighter">{stat.val}</span>
              <p className="text-[9px] font-black text-text-muted uppercase tracking-[0.2em]">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Audit Logs */}
      <div className="rounded-xl border border-border-custom bg-bg-card p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-border-custom">
          <div>
            <h3 className="text-lg font-bold font-display text-text-main">Audit Log Terbaru</h3>
            <p className="text-xs text-text-muted">Riwayat aktivitas kritikal petugas dan pengelolaan data</p>
          </div>
          <Link to="/superadmin/audit" className="text-xs font-black text-purple-600 bg-purple-50 dark:bg-purple-950/20 px-4 py-2 rounded-full uppercase tracking-widest border border-purple-200 dark:border-purple-900/30 hover:bg-purple-100 transition-all">
            Lihat Semua Log
          </Link>
        </div>

        <div className="flow-root">
          <ul className="-mb-8">
            {data?.recentLogs?.map((log, logIdx) => (
              <li key={log.id}>
                <div className="relative pb-8">
                  {logIdx !== data.recentLogs.length - 1 ? (
                    <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-border-custom" aria-hidden="true"></span>
                  ) : null}
                  <div className="relative flex space-x-4">
                    <div>
                      <span className="h-8 w-8 rounded-full bg-purple-600 text-white flex items-center justify-center ring-8 ring-bg-card">
                        <UserCheck className="h-4 w-4" />
                      </span>
                    </div>
                    <div className="flex-1 min-w-0 pt-1.5 flex justify-between space-x-4">
                      <div>
                        <p className="text-xs text-text-main leading-relaxed">
                          <span className="font-black">{log.user_name}</span> &bull; {log.aksi}{' '}
                          <span className="font-bold text-text-muted bg-bg-app px-2 py-0.5 rounded border border-border-custom text-[10px]">{log.target}</span>
                        </p>
                      </div>
                      <div className="text-right text-[10px] whitespace-nowrap text-text-muted font-bold">
                        <time>{new Date(log.created_at).toLocaleString('id-ID')}</time>
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            ))}
            {(!data?.recentLogs || data?.recentLogs.length === 0) && (
              <p className="text-center py-8 text-xs text-text-muted font-bold">Belum ada riwayat aktivitas audit</p>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
};
export default SuperAdminDashboard;
