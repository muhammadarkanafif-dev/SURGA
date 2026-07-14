import React, { useState, useEffect } from 'react';
import { ShieldCheck, Database, Loader2, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import axiosInstance from '../api/axiosInstance';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export const SuperAdminAudit = () => {
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const response = await axiosInstance.get('/superadmin/audit');
        setAuditLogs(response.data.data);
      } catch (error) {
        toast.error('Gagal mengambil audit logs');
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  // Escape nilai CSV agar aman dari koma dan newline
  const escapeCSV = (val) => {
    if (val === null || val === undefined) return '';
    const str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const downloadCSV = () => {
    if (auditLogs.length === 0) return toast.error('Tidak ada data untuk diunduh');

    const headers = ['No', 'Waktu', 'Nama User', 'Email', 'Aksi', 'Target', 'IP Address'];
    const rows = auditLogs.map((log, idx) => [
      idx + 1,
      new Date(log.created_at).toLocaleString('id-ID'),
      log.user_name,
      log.user_email,
      log.aksi,
      log.target,
      log.ip_address
    ]);

    const csvContent = [
      headers.map(escapeCSV).join(','),
      ...rows.map(row => row.map(escapeCSV).join(','))
    ].join('\n');

    // BOM untuk Excel agar encoding UTF-8 terbaca dengan benar
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `audit_log_surga_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success(`File CSV berhasil diunduh (${auditLogs.length} entri)`);
  };

  const downloadPDF = () => {
    if (auditLogs.length === 0) return toast.error('Tidak ada data untuk diunduh');

    try {
      const doc = new jsPDF({ orientation: 'landscape' });

      // Header dokumen
      doc.setFillColor(88, 28, 135); // purple-800
      doc.rect(0, 0, 297, 28, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      doc.text('SURGA — Audit Log Terenkripsi', 14, 12);

      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.text('Sistem Pengaduan Warga — Laporan Aktivitas Kritikal', 14, 19);
      doc.text(
        `Dicetak: ${new Date().toLocaleString('id-ID')}  |  Total: ${auditLogs.length} aktivitas`,
        14, 25
      );

      doc.setTextColor(0, 0, 0);

      // Tabel
      const tableData = auditLogs.map((log, idx) => [
        idx + 1,
        new Date(log.created_at).toLocaleString('id-ID'),
        log.user_name || '-',
        log.user_email || '-',
        log.aksi || '-',
        log.target || '-',
        log.ip_address || '-',
      ]);

      autoTable(doc, {
        head: [['No', 'Waktu', 'Nama User', 'Email', 'Aksi', 'Target', 'IP Address']],
        body: tableData,
        startY: 32,
        theme: 'grid',
        styles: {
          fontSize: 7.5,
          cellPadding: 2.5,
          font: 'helvetica',
          overflow: 'linebreak',
        },
        headStyles: {
          fillColor: [88, 28, 135],
          textColor: 255,
          fontStyle: 'bold',
          fontSize: 8,
        },
        columnStyles: {
          0: { halign: 'center', cellWidth: 10 },
          1: { cellWidth: 38 },
          2: { cellWidth: 32 },
          3: { cellWidth: 42 },
          4: { cellWidth: 45 },
          5: { cellWidth: 50 },
          6: { cellWidth: 30, halign: 'center' },
        },
        alternateRowStyles: { fillColor: [245, 243, 255] },
        didDrawPage: (data) => {
          const pageCount = doc.getNumberOfPages();
          doc.setFontSize(7.5);
          doc.setTextColor(150);
          doc.text(
            `Halaman ${data.pageNumber} dari ${pageCount}  —  SURGA Sistem Pengaduan Warga`,
            data.settings.margin.left,
            doc.internal.pageSize.height - 6
          );
        }
      });

      doc.save(`audit_log_surga_${new Date().toISOString().split('T')[0]}.pdf`);
      toast.success(`PDF berhasil diunduh (${auditLogs.length} aktivitas)`);
    } catch (error) {
      console.error('Error exporting PDF:', error);
      toast.error('Gagal mengekspor PDF: ' + error.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold font-display text-text-main flex items-center gap-1.5">
            <ShieldCheck className="h-5 w-5 text-purple-600" /> Audit Log Terenkripsi
          </h2>
          <p className="text-xs text-text-muted">Jejak log aktivitas kritikal petugas admin dan modifikasi data penting</p>
        </div>

        {/* Dua tombol: CSV dan PDF */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={downloadCSV}
            className="inline-flex items-center gap-2 rounded-lg bg-bg-card border border-border-custom hover:bg-bg-app px-4 py-2.5 text-xs font-bold text-text-main shadow-sm transition-all"
          >
            <Database className="h-4 w-4 text-emerald-500" />
            Unduh CSV
          </button>
          <button
            onClick={downloadPDF}
            className="inline-flex items-center gap-2 rounded-lg bg-purple-600 hover:bg-purple-700 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-all"
          >
            <FileText className="h-4 w-4" />
            Unduh PDF
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-border-custom bg-bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border-custom text-xs font-bold text-text-muted uppercase bg-bg-app/50 tracking-wider">
                <th className="p-4">Waktu</th>
                <th className="p-4">Aktor / Pengguna</th>
                <th className="p-4">Aktivitas Tindakan</th>
                <th className="p-4 text-right">Alamat IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-custom text-sm">
              {auditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-bg-app/60 transition-colors">
                  <td className="p-4 text-text-muted text-[10px] font-black whitespace-nowrap">
                    {new Date(log.created_at).toLocaleString('id-ID')}
                  </td>
                  <td className="p-4">
                    <p className="font-black text-text-main leading-tight italic">{log.user_name}</p>
                    <p className="text-[10px] font-bold text-text-muted">{log.user_email}</p>
                  </td>
                  <td className="p-4">
                    <div className="space-y-1">
                      <p className="text-xs font-black text-text-main">{log.aksi}</p>
                      <p className="text-[9px] font-bold text-text-muted bg-bg-app px-2 py-0.5 rounded border border-border-custom inline-block">
                        Target: {log.target}
                      </p>
                    </div>
                  </td>
                  <td className="p-4 text-right text-[10px] text-text-muted font-black tracking-widest uppercase">{log.ip_address}</td>
                </tr>
              ))}
              {loading && (
                <tr>
                  <td colSpan="4" className="p-10 text-center">
                    <Loader2 className="h-6 w-6 animate-spin mx-auto text-purple-600" />
                    <p className="mt-2 text-xs font-bold text-text-muted">Mengunduh riwayat log audit...</p>
                  </td>
                </tr>
              )}
              {!loading && auditLogs.length === 0 && (
                <tr>
                  <td colSpan="4" className="p-10 text-center text-xs font-bold text-text-muted">
                    Tidak ada aktivitas audit yang tercatat.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
export default SuperAdminAudit;
