import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { MapPin, Navigation2, ArrowRight, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import socket from '../socket/socketClient';
import toast from 'react-hot-toast';

// Fix Leaflet icon issue
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

export const AdminPeta = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchReports = async () => {
    try {
      const response = await axiosInstance.get('/laporan');
      setReports(response.data.data);
    } catch (error) {
      console.error('Error fetching reports for admin map:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleQuickUpdate = async (id, newStatus) => {
    setUpdatingId(id);
    try {
      await axiosInstance.put(`/laporan/${id}/status`, { status: newStatus });

      // Emit socket event to notify other users
      if (socket && socket.connected) {
        socket.emit('update_status', { reportId: id, status: newStatus });
      }

      toast.success(`Status laporan #${id} diupdate ke ${newStatus.toUpperCase()}`);
      // Refresh local state
      setReports(prev => prev.map(r => r.id === id ? { ...r, status: newStatus } : r));
    } catch (error) {
      toast.error('Gagal memperbarui status');
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'selesai': return 'emerald';
      case 'diproses': return 'blue';
      case 'ditolak': return 'rose';
      case 'hoax': return 'purple';
      default: return 'amber';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-black font-display text-text-main uppercase tracking-tight">Peta Operasional Petugas</h2>
          <p className="text-xs text-text-muted font-bold">Respon cepat aduan warga langsung dari koordinat lapangan</p>
        </div>

        <div className="flex bg-bg-card p-3 rounded-2xl border border-border-custom shadow-sm gap-5 text-[9px] font-black uppercase tracking-widest">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-yellow-500"></span>
            Antrean
          </div>
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-blue-500"></span>
            Proses
          </div>
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
            Tuntas
          </div>
        </div>
      </div>

      <div className="rounded-[32px] overflow-hidden border border-border-custom bg-bg-card shadow-xl h-[65vh] relative">
        {loading ? (
          <div className="w-full h-full bg-bg-app flex items-center justify-center">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <MapContainer
            center={[-6.2088, 106.8456]}
            zoom={13}
            className="w-full h-full z-0"
          >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            {reports.filter(r => r.latitude && r.longitude).map((r) => (
              <Marker key={r.id} position={[r.latitude, r.longitude]}>
                <Popup>
                  <div className="p-3 space-y-4 min-w-[220px]">
                    <div className="flex items-center justify-between border-b border-border-custom pb-2">
                      <span className={`text-[9px] font-black px-2 py-0.5 rounded uppercase tracking-tighter bg-${getStatusColor(r.status)}-500/10 text-${getStatusColor(r.status)}-600`}>
                        {r.status}
                      </span>
                      <span className="text-[9px] font-black text-text-muted">ID #{r.id}</span>
                    </div>

                    <div className="space-y-1">
                      <h4 className="text-sm font-black text-text-main leading-tight">{r.judul}</h4>
                      <p className="text-[10px] text-text-muted line-clamp-2">{r.deskripsi}</p>
                    </div>

                    <div className="flex flex-col gap-2 pt-2">
                      {r.status === 'menunggu' && (
                        <button
                          onClick={() => handleQuickUpdate(r.id, 'diproses')}
                          disabled={updatingId === r.id}
                          className="flex items-center justify-center gap-2 py-2.5 bg-blue-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-600 transition-all shadow-md active:scale-95"
                        >
                          <Navigation2 size={14} /> Proses Laporan
                        </button>
                      )}
                      {r.status === 'diproses' && (
                        <button
                          onClick={() => handleQuickUpdate(r.id, 'selesai')}
                          disabled={updatingId === r.id}
                          className="flex items-center justify-center gap-2 py-2.5 bg-emerald-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-600 transition-all shadow-md active:scale-95"
                        >
                          <Check size={14} /> Selesaikan
                        </button>
                      )}
                      <Link
                        to={`/admin/pengaduan/${r.id}`}
                        className="flex items-center justify-center gap-2 py-2.5 bg-text-main text-bg-card rounded-xl text-[10px] font-black uppercase tracking-widest hover:opacity-90 transition-all border border-transparent shadow-sm"
                      >
                        Kelola Lengkap <ArrowRight size={14} />
                      </Link>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        )}
      </div>
    </div>
  );
};
export default AdminPeta;
