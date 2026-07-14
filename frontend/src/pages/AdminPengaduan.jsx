import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Filter, FileSpreadsheet, Eye, Trash2, CheckCircle, Clock, AlertTriangle, XCircle, ShieldAlert } from 'lucide-react';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { LanguageContext } from '../context/LanguageContext';
import axiosInstance from '../api/axiosInstance';
import { getUploadUrl } from '../utils/mediaUrl';
import socket from '../socket/socketClient';
import { getStatusConfig } from '../constants/laporan';

export const AdminPengaduan = () => {
  const { t } = useContext(LanguageContext);
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const filteredReports = reports.filter(r =>
    r.judul.toLowerCase().includes(search.toLowerCase()) ||
    r.pelapor_nama.toLowerCase().includes(search.toLowerCase()) ||
    r.kategori.toLowerCase().includes(search.toLowerCase())
  );

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const response = await axiosInstance.get('/laporan');
        setReports(response.data.data);
      } catch (error) {
        console.error('Error fetching reports:', error);
        toast.error('Gagal mengambil daftar laporan');
      } finally {
        setLoading(false);
      }
    };
    fetchReports();

    // Listen socket events
    const handleNewReport = (newReport) => {
      setReports(prev => [newReport, ...prev]);
    };

    const handleStatusUpdated = (data) => {
      setReports(prev => prev.map(r =>
        r.id === data.reportId ? data.laporan : r
      ));
    };

    if (!socket.connected) {
      socket.connect();
    }

    socket.on('new_report', handleNewReport);
    socket.on('status_updated', handleStatusUpdated);

    return () => {
      socket.off('new_report', handleNewReport);
      socket.off('status_updated', handleStatusUpdated);
    };
  }, []);

  const handleExportPDF = () => {
    if (reports.length === 0) {
      toast.error('Tidak ada data laporan untuk diekspor');
      return;
    }

    try {
      const doc = new jsPDF({ orientation: 'landscape' });

      // Header
      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold');
      doc.text('SURGA - Sistem Pengaduan Warga', 14, 18);

      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      doc.text('Rekapitulasi Laporan Pengaduan', 14, 26);

      doc.setFontSize(9);
      doc.setTextColor(100);
      doc.text(
        `Dicetak pada: ${new Date().toLocaleDateString('id-ID', {
          weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
        })} — Total: ${reports.length} laporan`,
        14, 33
      );
      doc.setTextColor(0);

      // Garis pemisah header
      doc.setDrawColor(45, 184, 168);
      doc.setLineWidth(0.5);
      doc.line(14, 36, 283, 36);

      // Data tabel
      const tableData = reports.map((report, idx) => [
        idx + 1,
        report.id,
        report.pelapor_nama || '-',
        report.judul.length > 40 ? report.judul.substring(0, 40) + '...' : report.judul,
        report.kategori,
        new Date(report.created_at).toLocaleDateString('id-ID'),
        report.status?.toUpperCase() || 'MENUNGGU'
      ]);

      // autoTable v5 dipanggil sebagai fungsi dengan doc sebagai argumen pertama
      autoTable(doc, {
        head: [['No', 'ID', 'Pelapor', 'Judul Laporan', 'Kategori', 'Tanggal', 'Status']],
        body: tableData,
        startY: 40,
        theme: 'grid',
        styles: {
          fontSize: 8,
          cellPadding: 3,
          font: 'helvetica',
        },
        headStyles: {
          fillColor: [45, 184, 168],
          textColor: 255,
          fontStyle: 'bold',
          fontSize: 8,
        },
        columnStyles: {
          0: { halign: 'center', cellWidth: 10 },  // No
          1: { halign: 'center', cellWidth: 12 },  // ID
          2: { cellWidth: 35 },                    // Pelapor
          3: { cellWidth: 80 },                    // Judul
          4: { cellWidth: 30 },                    // Kategori
          5: { halign: 'center', cellWidth: 28 },  // Tanggal
          6: { halign: 'center', cellWidth: 25 },  // Status
        },
        alternateRowStyles: { fillColor: [248, 250, 252] },
        didDrawPage: (data) => {
          // Footer halaman
          const pageCount = doc.getNumberOfPages();
          doc.setFontSize(8);
          doc.setTextColor(150);
          doc.text(
            `Halaman ${data.pageNumber} dari ${pageCount}`,
            data.settings.margin.left,
            doc.internal.pageSize.height - 8
          );
        }
      });

      doc.save(`rekapitulasi-laporan-${new Date().toISOString().split('T')[0]}.pdf`);
      toast.success(`PDF berhasil diunduh! (${reports.length} laporan)`);
    } catch (error) {
      console.error('Error exporting PDF:', error);
      toast.error('Gagal mengekspor PDF: ' + error.message);
    }
  };


  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div>
          <p className="text-sm text-[#94A3B8] font-bold">Review, verifikasi, dan perbarui tahapan status penanganan laporan warga</p>
        </div>
        <button
          onClick={handleExportPDF}
          className="inline-flex items-center gap-2 rounded-2xl bg-[#EF4444] hover:bg-red-700 px-6 py-3.5 text-xs font-black text-white shadow-lg shadow-red-500/20 transition-all self-start lg:self-auto uppercase tracking-widest active:scale-95"
        >
          <FileSpreadsheet className="h-5 w-5" />
          Ekspor Laporan (PDF)
        </button>
      </div>

      {/* Filter Options */}
      <div className="bg-white dark:bg-[#16213E] border border-[#E2E8F0] dark:border-[#2A2A4A] p-5 rounded-[28px] shadow-sm flex flex-col md:flex-row gap-4 items-center transition-colors">
        <div className="relative flex-1 w-full">
          <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
            <Search className="h-5 w-5 text-[#94A3B8]" />
          </div>
          <input
            type="text"
            placeholder="Cari pelapor atau judul..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="block w-full rounded-2xl border border-[#E2E8F0] dark:border-[#2A2A4A] bg-[#F5F7FA] dark:bg-[#1A1A2E] py-3.5 pl-12 pr-4 text-sm focus:border-[#56DFCF] focus:outline-none focus:ring-4 focus:ring-[#56DFCF]/10 text-[#1A1A2E] dark:text-white font-bold transition-all"
          />
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <button className="flex-1 md:w-32 h-12 bg-white dark:bg-[#1A1A2E] border border-[#E2E8F0] dark:border-[#2A2A4A] rounded-2xl flex items-center justify-center gap-2 text-xs font-black text-[#64748B] dark:text-[#94A3B8] hover:bg-[#F5F7FA] dark:hover:bg-[#16213E] transition-all uppercase tracking-widest">
            <Filter size={16} /> Filter
          </button>
        </div>
      </div>

      {/* Table view */}
      <div className="rounded-[32px] border border-[#E2E8F0] dark:border-[#2A2A4A] bg-white dark:bg-[#16213E] shadow-xl overflow-hidden transition-colors">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2E8F0] dark:border-[#2A2A4A] text-[10px] font-black text-[#94A3B8] uppercase bg-[#F8FAFC] dark:bg-[#1A1A2E] tracking-[0.2em]">
                <th className="p-6">Pelapor</th>
                <th className="p-6">Judul Aduan</th>
                <th className="p-6">Kategori</th>
                <th className="p-6">Tanggal</th>
                <th className="p-6">Status</th>
                <th className="p-6 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9] dark:divide-[#2A2A4A] text-sm font-medium">
              {loading ? (
                Array(3).fill(0).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="p-6"><div className="h-9 w-24 bg-[#E2E8F0] dark:bg-[#2A2A4A] rounded-full"></div></td>
                    <td className="p-6"><div className="h-5 w-48 bg-[#E2E8F0] dark:bg-[#2A2A4A] rounded"></div></td>
                    <td className="p-6"><div className="h-5 w-24 bg-[#E2E8F0] dark:bg-[#2A2A4A] rounded-full"></div></td>
                    <td className="p-6"><div className="h-5 w-24 bg-[#E2E8F0] dark:bg-[#2A2A4A] rounded"></div></td>
                    <td className="p-6"><div className="h-8 w-24 bg-[#E2E8F0] dark:bg-[#2A2A4A] rounded-full"></div></td>
                    <td className="p-6 text-right"><div className="h-10 w-10 bg-[#E2E8F0] dark:bg-[#2A2A4A] rounded-xl ml-auto"></div></td>
                  </tr>
                ))
              ) : (
                filteredReports.map((ad) => (
                  <tr key={ad.id} className="hover:bg-[#F8FAFC] dark:hover:bg-[#1A1A2E]/50 transition-colors group cursor-pointer" onClick={() => navigate(`/admin/pengaduan/${ad.id}`)}>
                    <td className="p-6">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full overflow-hidden bg-[#E8FAF8] dark:bg-[#2DB8A8]/10 flex items-center justify-center font-black text-[#2DB8A8] border border-[#56DFCF]/30 shadow-sm shrink-0">
                          {ad.pelapor_avatar ? (
                            <img
                              key={ad.pelapor_avatar}
                              src={getUploadUrl(ad.pelapor_avatar)}
                              alt={ad.pelapor_nama}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            ad.pelapor_nama?.charAt(0) || 'W'
                          )}
                        </div>
                        <span className="text-[#1A1A2E] dark:text-white font-black">{ad.pelapor_nama}</span>
                      </div>
                    </td>
                    <td className="p-6 text-[#475569] dark:text-[#CBD5E1] max-w-xs truncate font-bold">{ad.judul}</td>
                    <td className="p-6">
                      <span className="bg-[#E8FAF8] dark:bg-[#2DB8A8]/10 text-[#2DB8A8] text-[9px] font-black px-3 py-1.5 rounded-lg uppercase tracking-widest border border-[#56DFCF]/20">
                        {ad.kategori}
                      </span>
                    </td>
                    <td className="p-6 text-[#94A3B8] font-bold">
                      {new Date(ad.created_at).toLocaleDateString('id-ID', { year: 'numeric', month: '2-digit', day: '2-digit' })}
                    </td>
                    <td className="p-6">
                      <div className="flex flex-col gap-1.5">
                        <span className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[9px] font-black uppercase tracking-widest border shadow-sm ${getStatusConfig(ad.status).bg} ${getStatusConfig(ad.status).text} ${getStatusConfig(ad.status).border}`}>
                          {getStatusConfig(ad.status).badge}
                        </span>
                        {ad.hoax_count > 0 && (
                          <span className="flex items-center gap-1 text-[8px] font-black text-rose-500 uppercase tracking-tighter animate-pulse">
                            <ShieldAlert size={10} /> {ad.hoax_count} Laporan Hoax
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-6 text-right">
                      <div className="flex items-center justify-end gap-3">
                        <Link
                          to={`/admin/pengaduan/${ad.id}`}
                          onClick={(e) => e.stopPropagation()}
                          className="p-3 rounded-xl border border-[#E2E8F0] dark:border-[#2A2A4A] bg-white dark:bg-[#1A1A2E] text-[#94A3B8] hover:text-[#2DB8A8] hover:border-[#2DB8A8] hover:shadow-lg transition-all"
                          title="Tinjau Detail"
                        >
                          <Eye className="h-5 w-5" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
export default AdminPengaduan;

