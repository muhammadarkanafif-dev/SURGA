import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Users, ShieldAlert, Loader2, PieChart, Activity, LayoutDashboard, AlertTriangle } from 'lucide-react';
import axiosInstance from '../api/axiosInstance';
import toast from 'react-hot-toast';

export const SuperAdminStatistik = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axiosInstance.get('/superadmin/stats');
        setData(response.data.data);
      } catch (error) {
        toast.error('Gagal memuat statistik global');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-purple-600 mb-4" />
        <p className="text-sm font-black text-text-muted uppercase tracking-widest italic animate-pulse">Menghitung Data Global...</p>
      </div>
    );
  }

  const reportData = data?.reports || {};
  const userData = data?.users || {};

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold font-display text-text-main flex items-center gap-1.5">
          <BarChart3 className="h-5 w-5 text-purple-600" /> Analisis Statistik Global
        </h2>
        <p className="text-xs text-text-muted">Pantau data agregat pengaduan dari seluruh kategori dan pertumbuhan pengguna secara makro</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Report Breakdown */}
        <div className="rounded-[40px] border border-border-custom bg-bg-card p-8 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-border-custom pb-4">
            <h3 className="text-sm font-black text-text-main uppercase tracking-widest flex items-center gap-2">
              <Activity className="h-4 w-4 text-purple-600" /> Status Aduan Global
            </h3>
            <span className="text-[10px] font-black text-purple-600 bg-purple-50 px-3 py-1 rounded-full border border-purple-200">LIVE</span>
          </div>
          <div className="space-y-6">
            {[
              { label: 'Menunggu', val: reportData.pending, color: 'bg-amber-500', total: reportData.total_reports },
              { label: 'Diproses', val: reportData.processed, color: 'bg-blue-500', total: reportData.total_reports },
              { label: 'Selesai', val: reportData.completed, color: 'bg-emerald-500', total: reportData.total_reports },
              { label: 'Ditolak/Hoax', val: reportData.hoax, color: 'bg-rose-500', total: reportData.total_reports },
            ].map((s, idx) => (
              <div key={idx} className="space-y-2">
                <div className="flex justify-between items-end">
                  <span className="text-xs font-black text-text-main uppercase tracking-tight">{s.label}</span>
                  <span className="text-xs font-black text-text-muted">{s.val || 0}</span>
                </div>
                <div className="h-3 w-full rounded-full bg-bg-app overflow-hidden border border-border-custom">
                  <div
                    className={`h-full ${s.color} transition-all duration-1000 ease-out rounded-full shadow-[0_0_10px_rgba(0,0,0,0.1)]`}
                    style={{ width: `${s.total > 0 ? (s.val / s.total) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* User Stats Card */}
        <div className="rounded-[40px] border border-border-custom bg-bg-card p-8 shadow-sm flex flex-col justify-between">
          <div className="space-y-8">
            <div className="flex items-center justify-between border-b border-border-custom pb-4">
              <h3 className="text-sm font-black text-text-main uppercase tracking-widest flex items-center gap-2">
                <Users className="h-4 w-4 text-teal-600" /> Demografi Sistem
              </h3>
            </div>
            <div className="grid grid-cols-2 gap-6">
              <div className="bg-bg-app border border-border-custom rounded-[32px] p-6 text-center group hover:border-purple-500/50 transition-all">
                <div className="h-10 w-10 rounded-2xl bg-purple-100 dark:bg-purple-950/30 flex items-center justify-center mx-auto mb-3 text-purple-600 group-hover:scale-110 transition-transform">
                  <Users size={20} />
                </div>
                <h4 className="text-3xl font-black font-display text-text-main tracking-tighter">{userData.total_warga || 0}</h4>
                <p className="text-[10px] text-text-muted uppercase font-black tracking-widest mt-1">Warga</p>
              </div>
              <div className="bg-bg-app border border-border-custom rounded-[32px] p-6 text-center group hover:border-teal-500/50 transition-all">
                <div className="h-10 w-10 rounded-2xl bg-teal-100 dark:bg-teal-950/30 flex items-center justify-center mx-auto mb-3 text-teal-600 group-hover:scale-110 transition-transform">
                  <ShieldAlert size={20} />
                </div>
                <h4 className="text-3xl font-black font-display text-text-main tracking-tighter">{userData.total_admin || 0}</h4>
                <p className="text-[10px] text-text-muted uppercase font-black tracking-widest mt-1">Admin</p>
              </div>
            </div>

            <div className="p-5 bg-gradient-to-br from-purple-600 to-indigo-700 rounded-3xl text-white shadow-lg shadow-purple-600/20">
              <div className="flex items-center gap-3 mb-2">
                <TrendingUp size={16} className="text-purple-200" />
                <span className="text-[10px] font-black uppercase tracking-[0.2em]">Sistem Insight</span>
              </div>
              <p className="text-xs font-bold leading-relaxed text-purple-50">
                Total aduan tercatat sebanyak <span className="text-white underline decoration-white/30 underline-offset-4">{reportData.total_reports || 0}</span> dengan tingkat penyelesaian {reportData.total_reports > 0 ? ((reportData.completed / reportData.total_reports) * 100).toFixed(1) : '0.0'}%. Performa sistem berada dalam status optimal.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default SuperAdminStatistik;
