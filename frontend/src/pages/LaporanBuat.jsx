import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Camera,
  MapPin,
  Send,
  ArrowLeft,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  Trash2,
  AlertCircle
} from 'lucide-react';
import axiosInstance from '../api/axiosInstance';
import { KATEGORI_UI } from '../constants/laporan';

import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

const LocationPicker = ({ position, setPosition }) => {
  useMapEvents({
    click(e) {
      setPosition({
        ...position,
        latitude: e.latlng.lat.toFixed(6),
        longitude: e.latlng.lng.toFixed(6)
      });
    },
  });
  return position.latitude ? <Marker position={[position.latitude, position.longitude]} /> : null;
};

export const LaporanBuat = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const categories = KATEGORI_UI;

  // Form State
  const [formData, setFormData] = useState({
    judul: '',
    deskripsi: '',
    kategori: '',
    latitude: '-6.2088',
    longitude: '106.8456',
    foto: null,
    fotoPreview: null
  });

  const handleNext = () => {
    if (step === 1 && !formData.kategori) return toast.error('Pilih kategori terlebih dahulu!');
    if (step === 3 && (!formData.judul || !formData.deskripsi)) return toast.error('Judul dan deskripsi wajib diisi!');
    setStep(step + 1);
  };

  const handleBack = () => setStep(step - 1);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) return toast.error('Ukuran file maksimal 5MB!');
      setFormData({
        ...formData,
        foto: file,
        fotoPreview: URL.createObjectURL(file)
      });
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    const data = new FormData();
    data.append('judul', formData.judul);
    data.append('kategori', formData.kategori);
    data.append('deskripsi', formData.deskripsi);
    data.append('latitude', formData.latitude);
    data.append('longitude', formData.longitude);
    if (formData.foto) data.append('foto', formData.foto);

    try {
      await axiosInstance.post('/laporan', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Laporan berhasil dikirim!');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Gagal mengirim laporan');
    } finally {
      setLoading(false);
    }
  };

  const renderStepIndicator = () => (
    <div className="flex items-center justify-between mb-12 relative px-4">
      {[1, 2, 3, 4].map((s) => (
        <div key={s} className="flex flex-col items-center gap-2 z-10">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${step === s ? 'bg-text-main text-bg-card ring-4 ring-bg-app shadow-lg' :
            step > s ? 'bg-primary text-bg-card' : 'bg-bg-card-muted text-text-muted'
            }`}>
            {step > s ? <CheckCircle2 size={16} /> : s}
          </div>
          <span className={`text-[10px] font-bold uppercase tracking-widest ${step === s ? 'text-text-main' : 'text-text-muted'}`}>
            {s === 1 ? 'Kategori' : s === 2 ? 'Lokasi' : s === 3 ? 'Detail' : 'Review'}
          </span>
        </div>
      ))}
      <div className="absolute top-4 left-0 w-full h-0.5 bg-border-custom -z-0"></div>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto pb-12 transition-colors">
      <div className="flex items-center gap-4 mb-8">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-bg-app rounded-full transition-colors">
          <ArrowLeft size={20} className="text-text-muted" />
        </button>
        <div>
          <h1 className="text-2xl font-black font-display text-text-main">Buat Laporan Baru</h1>
          <p className="text-sm text-text-muted font-bold">Lengkapi data laporan Anda secara bertahap</p>
        </div>
      </div>

      {renderStepIndicator()}

      <div className="bg-bg-card rounded-3xl p-8 border border-border-custom shadow-sm animate-fade-in min-h-[400px] flex flex-col">
        {step === 1 && (
          <div className="space-y-6 flex-1">
            <h3 className="text-lg font-black text-text-main font-display">Pilih Kategori Permasalahan</h3>
            <div className="grid grid-cols-2 gap-4">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setFormData({ ...formData, kategori: cat.id })}
                  className={`p-6 rounded-2xl border-2 transition-all flex flex-col items-center gap-3 group ${formData.kategori === cat.id
                    ? 'border-primary bg-primary/10 shadow-teal'
                    : 'border-border-custom hover:border-primary hover:bg-bg-app'
                    }`}
                >
                  <span className="text-4xl group-hover:scale-110 transition-transform">{cat.icon}</span>
                  <span className={`text-sm font-bold ${formData.kategori === cat.id ? 'text-primary' : 'text-text-muted'}`}>
                    {cat.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6 flex-1">
            <h3 className="text-lg font-black text-text-main font-display">Tentukan Lokasi Kejadian</h3>
            <div className="relative h-80 rounded-3xl bg-bg-app border border-border-custom overflow-hidden shadow-inner group">
              <MapContainer
                center={[formData.latitude, formData.longitude]}
                zoom={13}
                className="w-full h-full z-0"
              >
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <LocationPicker position={formData} setPosition={setFormData} />
              </MapContainer>
              <div className="absolute top-4 left-4 z-[400] bg-bg-card/90 backdrop-blur px-4 py-2 rounded-xl text-[10px] font-black text-text-main border border-border-custom shadow-lg">
                Klik pada peta untuk mengubah lokasi
              </div>
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-[400] bg-primary text-white px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest shadow-teal flex items-center gap-2">
                <MapPin size={12} /> {formData.latitude}, {formData.longitude}
              </div>
            </div>
            <p className="text-[10px] text-text-muted font-bold text-center italic">
              *Koordinat GPS akan dikirimkan ke tim respon lapangan untuk penanganan presisi.
            </p>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6 flex-1">
            <h3 className="text-lg font-black text-text-main font-display">Detail & Lampiran</h3>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-text-muted uppercase tracking-widest pl-1">Judul Laporan</label>
                <input
                  value={formData.judul}
                  onChange={(e) => setFormData({ ...formData, judul: e.target.value })}
                  placeholder="Misal: Lampu Jalan RT 03 Mati"
                  className="w-full px-4 py-3 bg-bg-app border border-border-custom rounded-xl text-sm focus:outline-none focus:border-primary text-text-main"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-text-muted uppercase tracking-widest pl-1">Deskripsi Lengkap</label>
                <textarea
                  value={formData.deskripsi}
                  onChange={(e) => setFormData({ ...formData, deskripsi: e.target.value })}
                  rows={4}
                  placeholder="Ceritakan detail permasalahan..."
                  className="w-full px-4 py-3 bg-bg-app border border-border-custom rounded-xl text-sm focus:outline-none focus:border-primary resize-none text-text-main"
                ></textarea>
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-text-muted uppercase tracking-widest pl-1">Lampiran Foto</label>
                {formData.fotoPreview ? (
                  <div className="relative rounded-2xl overflow-hidden border border-border-custom">
                    <img src={formData.fotoPreview} alt="Preview" className="w-full h-48 object-cover" />
                    <button
                      onClick={() => setFormData({ ...formData, foto: null, fotoPreview: null })}
                      className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full shadow-lg hover:bg-red-600"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center h-48 border-2 border-dashed border-border-custom rounded-2xl cursor-pointer hover:bg-bg-app transition-colors gap-2">
                    <Camera size={32} className="text-text-muted opacity-50" />
                    <span className="text-xs font-bold text-text-muted">Klik untuk Unggah Foto</span>
                    <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                  </label>
                )}
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6 flex-1">
            <h3 className="text-lg font-black text-text-main font-display">Konfirmasi Laporan</h3>
            <div className="p-6 bg-bg-app rounded-2xl space-y-4 border border-border-custom">
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <span className="text-[9px] font-black text-primary uppercase tracking-widest px-2 py-0.5 bg-primary/10 rounded">{formData.kategori}</span>
                  <h4 className="text-lg font-black text-text-main">{formData.judul}</h4>
                </div>
                <div className="w-12 h-12 rounded-xl bg-bg-card border border-border-custom flex items-center justify-center p-1">
                  {formData.fotoPreview ? <img src={formData.fotoPreview} className="w-full h-full object-cover rounded-lg" /> : '🖼️'}
                </div>
              </div>
              <p className="text-sm text-text-muted leading-relaxed line-clamp-3">{formData.deskripsi}</p>
              <div className="flex items-center gap-2 text-[10px] font-bold text-text-muted border-t border-border-custom pt-3">
                <MapPin size={12} className="text-primary" />
                {formData.latitude}, {formData.longitude}
              </div>
            </div>
            <div className="p-4 bg-amber-50 rounded-xl flex gap-3 border border-amber-100">
              <AlertCircle size={20} className="text-amber-500 shrink-0" />
              <p className="text-[10px] text-amber-700 font-bold leading-relaxed">
                Pastikan data sudah benar. Laporan yang sudah dikirim akan masuk ke tahap verifikasi oleh Admin RW setempat.
              </p>
            </div>
          </div>
        )}

        <div className="mt-12 flex items-center justify-between pt-6 border-t border-border-custom">
          {step > 1 ? (
            <button onClick={handleBack} className="flex items-center gap-2 px-6 py-3 text-sm font-black text-text-muted hover:text-text-main transition-colors">
              <ChevronLeft size={18} /> Kembali
            </button>
          ) : <div />}

          {step < 4 ? (
            <button onClick={handleNext} className="flex items-center gap-2 px-8 py-3 bg-text-main text-bg-card rounded-xl font-black text-sm hover:shadow-lg transition-all transform active:scale-95 group">
              Lanjutkan <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="flex items-center gap-2 px-8 py-3 bg-primary text-bg-card rounded-xl font-black text-sm hover:opacity-90 transition-all transform active:scale-95 disabled:opacity-50"
            >
              {loading ? 'Mengirim...' : 'Kirim Laporan Sekarang'} <Send size={18} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default LaporanBuat;
