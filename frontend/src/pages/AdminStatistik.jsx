import React, { useState, useEffect, useContext } from 'react';
import {
  BarChart3,
  TrendingUp,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  Inbox,
  Activity,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import axiosInstance from '../api/axiosInstance';
import socket from '../socket/socketClient';
import { LanguageContext } from '../context/LanguageContext';

export const AdminStatistik = () => {
  const { locale } = useContext(LanguageContext);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);

  const fetchData = async () => {
    try {
      const [repRes, setRes] = await Promise.all([
        axiosInstance.get('/laporan'),
        axiosInstance.get('/settings')
      ]);
      setReports(repRes.data.data);
      if (setRes.data.data.categories) {
        setCategories(setRes.data.data.categories);
      }
    } catch (error) {
      console.error('Error fetching statistics data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    const handleNewReport = (newReport) => {
      setReports(prev => [newReport, ...prev]);
    };

    const handleStatusUpdated = (data) => {
      setReports(prev => prev.map(r =>
        r.id === data.reportId ? data.laporan : r
      ));
    };

    if (!socket.connected) socket.connect();
    socket.on('new_report', handleNewReport);
    socket.on('status_updated', handleStatusUpdated);

    return () => {
      socket.off('new_report', handleNewReport);
      socket.off('status_updated', handleStatusUpdated);
    };
  }, []);

  // Stats Calculations
  const total = reports.length;
  const pending = reports.filter(r => r.status === 'menunggu').length;
  const processed = reports.filter(r => r.status === 'diproses').length;
  const completed = reports.filter(r => r.status === 'selesai').length;

  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  // Chart Data: Volume per Day (Last 7 Days)
  const getDailyVolume = () => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const label = d.toLocaleDateString(locale === 'id' ? 'id-ID' : 'en-US', { weekday: 'short' });
      const count = reports.filter(r => {
        const rDate = new Date(r.created_at);
        return rDate.toDateString() === d.toDateString();
      }).length;
      days.push({ label, val: count });
    }
    return days;
  };

  const chartData = getDailyVolume();
  const maxVal = Math.max(...chartData.map(d => d.val), 5); // Minimum 5 for scaling

  // Category Distribution
  const categoryStats = categories.map(cat => {
    const catReports = reports.filter(r => r.kategori === cat.id);
    const catCompleted = catReports.filter(r => r.status === 'selesai').length;
    const rate = catReports.length > 0 ? Math.round((catCompleted / catReports.length) * 100) : 0;
    return { ...cat, count: catReports.length, rate };
  }).sort((a, b) => b.count - a.count).slice(0, 5);

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black font-display text-text-main uppercase tracking-tight">Statistik Real-Time</h2>
          <p className="text-sm text-text-muted font-bold">Monitor performa layanan dan efisiensi respon petugas secara live</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 text-emerald-500 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-500/20">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          Live Monitoring Active
        </div>
      </div>

      {/* Counter Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Laporan', val: total, icon: <Inbox size={20} />, color: 'text-text-main', bg: 'bg-bg-card' },
          { label: 'Menunggu', val: pending, icon: <Clock size={20} />, color: 'text-amber-500', bg: 'bg-bg-card' },
          { label: 'Diproses', val: processed, icon: <Activity size={20} />, color: 'text-blue-500', bg: 'bg-bg-card' },
          { label: 'Selesai', val: completed, icon: <CheckCircle2 size={20} />, color: 'text-emerald-500', bg: 'bg-bg-card' },
        ].map((stat, i) => (
          <div key={i} className={`${stat.bg} p-6 rounded-[32px] border border-border-custom shadow-sm hover:shadow-xl transition-all group overflow-hidden relative`}>
            <div className="flex items-center justify-between relative z-10">
              <div className={`p-3 rounded-2xl ${stat.color} bg-bg-app border border-border-custom group-hover:scale-110 transition-transform`}>
                {stat.icon}
              </div>
              <span className="text-3xl font-black text-text-main tracking-tighter">{stat.val}</span>
            </div>
            <p className="mt-4 text-[10px] font-black text-text-muted uppercase tracking-[0.2em] relative z-10">{stat.label}</p>
            {/* Subtle background decoration */}
            <div className={`absolute -right-4 -bottom-4 opacity-5 group-hover:scale-150 transition-transform duration-700 ${stat.color}`}>
              {stat.icon}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Chart Card */}
        <div className="rounded-[40px] border border-border-custom bg-bg-card p-8 shadow-xl space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-border-custom">
            <h3 className="text-base font-black text-text-main flex items-center gap-2 uppercase tracking-wide">
              <BarChart3 className="h-5 w-5 text-primary" /> Volume Laporan (7 Hari Terakhir)
            </h3>
          </div>

          <div className="h-64 flex items-end justify-between pt-10 px-4 relative">
            {/* Grid Lines */}
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-[0.03] pt-10 pb-6 px-1">
              {[1, 2, 3, 4].map(l => <div key={l} className="w-full h-[1px] bg-text-main"></div>)}
            </div>

            {chartData.map((data, idx) => (
              <div key={idx} className="flex flex-col items-center gap-3 w-full group/bar">
                <div className="opacity-0 group-hover/bar:opacity-100 transition-opacity bg-text-main text-bg-card text-[10px] font-black px-2 py-1 rounded shadow-lg -mb-1">
                  {data.val}
                </div>
                <div
                  style={{ height: `${(data.val / maxVal) * 160}px`, minHeight: data.val > 0 ? '4px' : '2px' }}
                  className={`w-12 rounded-t-xl transition-all duration-1000 ease-out border-t-2 border-white/10 ${idx === 6 ? 'bg-primary shadow-teal' : 'bg-text-muted/20 group-hover/bar:bg-primary/50'
                    }`}
                ></div>
                <span className="text-[10px] font-black text-text-muted uppercase tracking-widest">{data.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Breakdown Card */}
        <div className="rounded-[40px] border border-border-custom bg-bg-card p-8 shadow-xl space-y-8">
          <div className="flex items-center justify-between pb-4 border-b border-border-custom">
            <h3 className="text-base font-black text-text-main flex items-center gap-2 uppercase tracking-wide">
              <TrendingUp className="h-5 w-5 text-emerald-500" /> Rasio Penyelesaian Kategori
            </h3>
            <div className="text-right">
              <span className="text-2xl font-black text-emerald-500">{completionRate}%</span>
              <p className="text-[8px] font-black text-text-muted uppercase tracking-tighter">Global Success</p>
            </div>
          </div>

          <div className="space-y-6">
            {categoryStats.map((cat, i) => (
              <div key={i} className="space-y-2 group">
                <div className="flex justify-between items-end">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl group-hover:scale-125 transition-transform inline-block">{cat.icon}</span>
                    <div>
                      <h5 className="text-[10px] font-black text-text-main uppercase tracking-widest">{cat.label}</h5>
                      <p className="text-[9px] text-text-muted font-bold">{cat.count} Total Aduan</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-black text-emerald-500 tracking-widest bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    {cat.rate}% CLEAR
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-bg-app border border-border-custom overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all duration-1000 shadow-sm"
                    style={{ width: `${cat.rate}%` }}
                  ></div>
                </div>
              </div>
            ))}

            {categoryStats.length === 0 && (
              <div className="text-center py-12">
                <Inbox className="h-12 w-12 text-border-custom mx-auto mb-4" />
                <p className="text-xs font-bold text-text-muted">Data kategori belum tersedia</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer Insight */}
      <div className="p-8 bg-primary/5 rounded-[40px] border border-primary/20 flex flex-col md:flex-row items-center gap-6">
        <div className="p-4 bg-primary text-white rounded-3xl shadow-teal">
          <Activity size={32} />
        </div>
        <div className="flex-1 text-center md:text-left">
          <h4 className="text-lg font-black text-text-main">Wawasan Operasional</h4>
          <p className="text-xs text-text-muted font-bold leading-relaxed">
            Tingkat penyelesaian aduan saat ini berada di angka <span className="text-emerald-500">{completionRate}%</span>.
            Sistem mendeteksi <span className="text-primary font-black">{pending} laporan</span> baru yang memerlukan respon cepat tim lapangan hari ini.
          </p>
        </div>
        <div className="flex flex-col gap-2 w-full md:w-auto">
          <div className="px-5 py-2 bg-bg-card border border-border-custom rounded-xl text-center">
            <span className="text-[8px] font-black text-text-muted uppercase tracking-widest block">Response Velocity</span>
            <span className="text-sm font-black text-text-main flex items-center justify-center gap-1">
              <ArrowUp size={14} className="text-emerald-500" /> 12% Fast
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
export default AdminStatistik;
