import React, { useState, useEffect } from 'react';
import { Settings, Save, Globe, ShieldAlert, Loader2, Plus, Trash2, Pencil, Check, X, Map } from 'lucide-react';
import toast from 'react-hot-toast';
import axiosInstance from '../api/axiosInstance';

export const SuperAdminKonfigurasi = () => {
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState({
    rw_name: '',
    rw_contact: '',
    rw_email: '',
    rw_address: '',
    rw_timezone: 'Asia/Jakarta'
  });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await axiosInstance.get('/settings');
        setSettings(response.data.data);
      } catch (error) {
        toast.error('Gagal memuat pengaturan');
      }
    };
    fetchSettings();
  }, []);

  // === Wilayah State ===
  const [wilayah, setWilayah] = useState([]);
  const [wilayahLoading, setWilayahLoading] = useState(true);
  const [newRW, setNewRW] = useState('');
  const [newRT, setNewRT] = useState('');
  const [filterRW, setFilterRW] = useState('all');

  // Edit state
  const [editingId, setEditingId] = useState(null);
  const [editRW, setEditRW] = useState('');
  const [editRT, setEditRT] = useState('');
  const [editLoading, setEditLoading] = useState(false);

  const fetchWilayah = async () => {
    setWilayahLoading(true);
    try {
      const res = await axiosInstance.get('/wilayah');
      setWilayah(res.data.data.list || []);
    } catch {
      toast.error('Gagal memuat data wilayah');
    } finally {
      setWilayahLoading(false);
    }
  };

  useEffect(() => { fetchWilayah(); }, []);

  const handleAddWilayah = async (e) => {
    e.preventDefault();
    if (!newRW || !newRT) return toast.error('RW dan RT wajib diisi');
    try {
      await axiosInstance.post('/wilayah', { rw: newRW.padStart(2, '0'), rt: newRT.padStart(2, '0') });
      toast.success(`RT ${newRT} RW ${newRW} berhasil ditambahkan!`);
      setNewRW(''); setNewRT('');
      fetchWilayah();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menambah wilayah');
    }
  };

  const handleStartEdit = (w) => {
    setEditingId(w.id);
    setEditRW(w.rw);
    setEditRT(w.rt);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditRW('');
    setEditRT('');
  };

  const handleSaveEdit = async (id) => {
    if (!editRW || !editRT) return toast.error('RW dan RT wajib diisi');
    setEditLoading(true);
    try {
      await axiosInstance.put(`/wilayah/${id}`, {
        rw: editRW.toString().padStart(2, '0'),
        rt: editRT.toString().padStart(2, '0')
      });
      toast.success('Wilayah berhasil diperbarui!');
      setEditingId(null);
      fetchWilayah();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal memperbarui wilayah');
    } finally {
      setEditLoading(false);
    }
  };

  const handleDeleteWilayah = async (id, rw, rt) => {
    if (!window.confirm(`Hapus RT ${rt} dari RW ${rw} secara permanen?`)) return;
    try {
      await axiosInstance.delete(`/wilayah/${id}`);
      toast.success('Wilayah berhasil dihapus');
      fetchWilayah();
    } catch {
      toast.error('Gagal menghapus wilayah');
    }
  };

  const uniqueRWs = [...new Set(wilayah.map(w => w.rw))].sort();
  const filteredWilayah = filterRW === 'all' ? wilayah : wilayah.filter(w => w.rw === filterRW);

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axiosInstance.patch('/settings', settings);
      toast.success('Konfigurasi sistem berhasil diperbarui secara global!');
    } catch (error) {
      toast.error('Gagal memperbarui konfigurasi');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h2 className="text-xl font-bold font-display text-text-main flex items-center gap-1.5">
          <Settings className="h-5 w-5 text-purple-600" /> Konfigurasi Sistem SURGA
        </h2>
        <p className="text-xs text-text-muted">Atur parameter global, integrasi API, batasan file, dan sistem autentikasi</p>
      </div>

      <div className="rounded-xl border border-border-custom bg-bg-card p-6 shadow-sm">
        <form onSubmit={handleSave} className="space-y-5">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-text-muted uppercase mb-1">Nama RW / Organisasi</label>
              <input
                type="text"
                value={settings.rw_name}
                onChange={(e) => setSettings({ ...settings, rw_name: e.target.value })}
                className="block w-full rounded-lg border border-border-custom bg-bg-app py-3 px-3 text-sm focus:border-purple-500 focus:outline-none text-text-main"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-muted uppercase mb-1">Email RW</label>
              <input
                type="email"
                value={settings.rw_email}
                onChange={(e) => setSettings({ ...settings, rw_email: e.target.value })}
                className="block w-full rounded-lg border border-border-custom bg-bg-app py-3 px-3 text-sm focus:border-purple-500 focus:outline-none text-text-main"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-muted uppercase mb-1">Kontak Pengurus (WA/Telp)</label>
              <input
                type="text"
                value={settings.rw_contact}
                onChange={(e) => setSettings({ ...settings, rw_contact: e.target.value })}
                className="block w-full rounded-lg border border-border-custom bg-bg-app py-3 px-3 text-sm focus:border-purple-500 focus:outline-none text-text-main"
              />
            </div>
            <div className="flex items-center justify-between py-2">
              <div>
                <h4 className="text-sm font-bold text-text-main">Registrasi Warga Terbuka</h4>
                <p className="text-xs text-text-muted">Izinkan warga mendaftar sendiri secara online</p>
              </div>
              <input type="checkbox" defaultChecked className="h-5 w-5 rounded border-gray-300 text-purple-600 focus:ring-purple-500 cursor-pointer" />
            </div>
            <div className="flex items-center justify-between py-2 border-t border-border-custom pt-4">
              <div>
                <h4 className="text-sm font-bold text-text-main">Broadcast Real-time Pemberitahuan</h4>
                <p className="text-xs text-text-muted">Kirim event realtime via Socket.io ke semua user aktif</p>
              </div>
              <input type="checkbox" defaultChecked className="h-5 w-5 rounded border-gray-300 text-purple-600 focus:ring-purple-500 cursor-pointer" />
            </div>

            {/* Category Management */}
            <div className="space-y-4 pt-6 border-t border-border-custom">
              <div>
                <h4 className="text-sm font-bold text-text-main flex items-center gap-2">
                  <Globe className="h-4 w-4 text-emerald-500" /> Manajemen Kategori Laporan
                </h4>
                <p className="text-[10px] text-text-muted font-bold uppercase tracking-widest mt-1">Sesuaikan kategori pengaduan warga</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {settings.categories?.map((cat, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-bg-app rounded-xl border border-border-custom group">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{cat.icon}</span>
                      <span className="text-xs font-bold text-text-main">{cat.label}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const newCats = settings.categories.filter((_, i) => i !== index);
                        setSettings({ ...settings, categories: newCats });
                      }}
                      className="p-1.5 text-text-muted hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <ShieldAlert className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2 p-4 bg-bg-app rounded-2xl border border-dashed border-border-custom">
                <input
                  type="text"
                  id="new-cat-icon"
                  placeholder="Emoji"
                  className="w-16 px-3 py-2 bg-bg-card border border-border-custom rounded-lg text-sm text-center"
                />
                <input
                  type="text"
                  id="new-cat-label"
                  placeholder="Nama Kategori Baru..."
                  className="flex-1 px-4 py-2 bg-bg-card border border-border-custom rounded-lg text-sm"
                />
                <button
                  type="button"
                  onClick={() => {
                    const icon = document.getElementById('new-cat-icon').value || '📁';
                    const label = document.getElementById('new-cat-label').value;
                    if (!label) return toast.error('Nama kategori wajib diisi');
                    setSettings({
                      ...settings,
                      categories: [...(settings.categories || []), { id: label, label, icon }]
                    });
                    document.getElementById('new-cat-icon').value = '';
                    document.getElementById('new-cat-label').value = '';
                  }}
                  className="px-4 py-2 bg-emerald-500 text-white rounded-lg text-xs font-bold"
                >
                  Tambah
                </button>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-border-custom flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-full bg-purple-600 hover:bg-purple-700 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-all disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Simpan Konfigurasi
            </button>
          </div>
        </form>
      </div>

      {/* ===== KELOLA WILAYAH SECTION ===== */}
      <div className="space-y-5">
        <div className="flex items-center gap-2">
          <Map className="h-5 w-5 text-purple-600" />
          <div>
            <h3 className="text-base font-black text-text-main">Manajemen Wilayah (RT/RW)</h3>
            <p className="text-[11px] text-text-muted">Tambah, edit, atau hapus data RT & RW yang tersedia untuk pendaftaran warga</p>
          </div>
        </div>

        {/* Add New Wilayah Form */}
        <form onSubmit={handleAddWilayah} className="rounded-2xl border border-dashed border-purple-300 dark:border-purple-800/50 bg-purple-50/50 dark:bg-purple-950/10 p-5">
          <p className="text-[10px] font-black text-purple-600 uppercase tracking-widest mb-4">Tambah RT/RW Baru</p>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <label className="text-[9px] font-black text-text-muted uppercase tracking-widest block mb-1 ml-1">Nomor RW</label>
              <input
                type="number" min="1" max="99"
                placeholder="Cth: 4"
                value={newRW}
                onChange={(e) => setNewRW(e.target.value)}
                className="w-full px-4 py-2.5 bg-bg-card border border-border-custom rounded-xl text-sm font-bold focus:outline-none focus:ring-1 focus:ring-purple-500"
              />
            </div>
            <div className="flex-1 relative">
              <label className="text-[9px] font-black text-text-muted uppercase tracking-widest block mb-1 ml-1">Nomor RT</label>
              <input
                type="number" min="1" max="99"
                placeholder="Cth: 5"
                value={newRT}
                onChange={(e) => setNewRT(e.target.value)}
                className="w-full px-4 py-2.5 bg-bg-card border border-border-custom rounded-xl text-sm font-bold focus:outline-none focus:ring-1 focus:ring-purple-500"
              />
            </div>
            <div className="flex items-end">
              <button type="submit" className="w-full sm:w-auto inline-flex items-center gap-2 px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-black transition-all shadow-md shadow-purple-600/20">
                <Plus size={14} /> Tambah
              </button>
            </div>
          </div>
        </form>

        {/* Filter by RW */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setFilterRW('all')}
            className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider whitespace-nowrap transition-all ${filterRW === 'all' ? 'bg-purple-600 text-white shadow-md' : 'bg-bg-card border border-border-custom text-text-muted hover:border-purple-400'}`}
          >
            Semua
          </button>
          {uniqueRWs.map(rw => (
            <button
              key={rw}
              onClick={() => setFilterRW(rw)}
              className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider whitespace-nowrap transition-all ${filterRW === rw ? 'bg-purple-600 text-white shadow-md' : 'bg-bg-card border border-border-custom text-text-muted hover:border-purple-400'}`}
            >
              RW {rw}
            </button>
          ))}
        </div>

        {/* Wilayah Table */}
        <div className="rounded-xl border border-border-custom bg-bg-card shadow-sm overflow-hidden">
          {wilayahLoading ? (
            <div className="p-10 text-center">
              <Loader2 className="h-6 w-6 animate-spin mx-auto text-purple-600" />
              <p className="mt-2 text-xs font-bold text-text-muted">Memuat data wilayah...</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border-custom text-[10px] font-black text-text-muted uppercase tracking-wider bg-bg-app/50">
                  <th className="px-5 py-3">RW</th>
                  <th className="px-5 py-3">RT</th>
                  <th className="px-5 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-custom">
                {filteredWilayah.map((w) => (
                  <tr key={w.id} className="hover:bg-bg-app/40 transition-colors group">
                    {editingId === w.id ? (
                      <>
                        <td className="px-5 py-2">
                          <input
                            type="number" min="1" max="99"
                            value={editRW}
                            onChange={(e) => setEditRW(e.target.value)}
                            className="w-20 px-3 py-1.5 bg-bg-card border border-purple-400 rounded-lg text-sm font-bold focus:outline-none focus:ring-1 focus:ring-purple-500"
                          />
                        </td>
                        <td className="px-5 py-2">
                          <input
                            type="number" min="1" max="99"
                            value={editRT}
                            onChange={(e) => setEditRT(e.target.value)}
                            className="w-20 px-3 py-1.5 bg-bg-card border border-purple-400 rounded-lg text-sm font-bold focus:outline-none focus:ring-1 focus:ring-purple-500"
                          />
                        </td>
                        <td className="px-5 py-2">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => handleSaveEdit(w.id)}
                              disabled={editLoading}
                              className="p-1.5 rounded-lg border bg-emerald-50 text-emerald-600 border-emerald-200 hover:bg-emerald-100 transition-all"
                              title="Simpan"
                            >
                              {editLoading ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                            </button>
                            <button
                              onClick={handleCancelEdit}
                              className="p-1.5 rounded-lg border bg-slate-50 text-text-muted border-border-custom hover:bg-rose-50 hover:text-rose-500 transition-all"
                              title="Batal"
                            >
                              <X size={14} />
                            </button>
                          </div>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="px-5 py-3 font-black text-text-main text-sm">RW {w.rw}</td>
                        <td className="px-5 py-3 font-bold text-text-muted text-sm">RT {w.rt}</td>
                        <td className="px-5 py-3">
                          <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => handleStartEdit(w)}
                              title="Edit wilayah"
                              className="p-1.5 rounded-lg border bg-purple-50 text-purple-600 border-purple-200 hover:bg-purple-100 transition-all"
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              onClick={() => handleDeleteWilayah(w.id, w.rw, w.rt)}
                              title="Hapus permanen"
                              className="p-1.5 rounded-lg border bg-slate-50 hover:bg-rose-600 hover:text-white text-text-muted border-border-custom transition-all"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </>
                    )}
                  </tr>
                ))}
                {filteredWilayah.length === 0 && (
                  <tr>
                    <td colSpan="3" className="p-8 text-center text-xs font-bold text-text-muted">
                      Belum ada data wilayah. Tambahkan RT/RW di atas.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
export default SuperAdminKonfigurasi;
