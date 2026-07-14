import React, { useEffect, useState, useContext } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { MapPin, Navigation, Info, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import { LanguageContext } from '../context/LanguageContext';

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

// Custom Icons for Status
const getMarkerIcon = (status) => {
  let color = '#EAB308'; // Default Yellow
  if (status === 'selesai') color = '#10B981';
  if (status === 'diproses') color = '#3B82F6';

  return L.divIcon({
    className: 'custom-div-icon',
    html: `<div style="background-color: ${color};" class="w-4 h-4 rounded-full border-2 border-white shadow-lg"></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8]
  });
};

export const PetaSebaran = () => {
  const { locale } = useContext(LanguageContext);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const response = await axiosInstance.get('/laporan');
        setReports(response.data.data);
      } catch (error) {
        console.error('Error fetching reports for map:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 space-y-6 py-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black font-display text-text-main uppercase tracking-tight">Peta Sebaran Laporan</h2>
          <p className="text-xs text-text-muted font-bold">Visualisasi geografis pengaduan warga secara real-time</p>
        </div>

        <div className="bg-bg-card p-4 rounded-2xl border border-border-custom shadow-sm flex flex-wrap gap-6 text-[10px] font-black uppercase tracking-widest">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-yellow-500 shadow-sm"></span>
            Menunggu
          </div>
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-blue-500 shadow-sm"></span>
            Diproses
          </div>
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-emerald-500 shadow-sm"></span>
            Selesai
          </div>
        </div>
      </div>

      <div className="rounded-[32px] overflow-hidden border border-border-custom bg-bg-card shadow-xl h-[70vh] relative group">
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
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {reports.filter(r => r.latitude && r.longitude).map((r) => (
              <Marker
                key={r.id}
                position={[r.latitude, r.longitude]}
                icon={getMarkerIcon(r.status)}
              >
                <Popup className="custom-popup">
                  <div className="p-2 space-y-3 min-w-[200px]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[9px] font-black bg-primary/10 text-primary px-2 py-0.5 rounded uppercase tracking-tighter">
                        {r.kategori}
                      </span>
                      <span className="text-[8px] font-bold text-text-muted">
                        Laporan #{r.id}
                      </span>
                    </div>
                    <h4 className="text-sm font-black text-text-main line-clamp-1">{r.judul}</h4>
                    <p className="text-[10px] text-text-muted italic line-clamp-2 leading-relaxed">{r.deskripsi}</p>
                    <Link
                      to={`/laporan/${r.id}`}
                      className="flex items-center justify-center gap-2 w-full py-2 bg-text-main text-bg-card rounded-lg text-[10px] font-black uppercase tracking-widest hover:opacity-90 transition-all"
                    >
                      Lihat Detail <ArrowUpRight size={14} />
                    </Link>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        )}

        {/* Floating Controls Overlay */}
        <div className="absolute bottom-6 right-6 z-[400] flex flex-col gap-2">
          <button className="p-3 bg-bg-card border border-border-custom rounded-xl shadow-lg hover:bg-bg-app transition-all text-text-main">
            <Navigation size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};
export default PetaSebaran;
