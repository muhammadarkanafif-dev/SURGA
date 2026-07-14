import React, { useState, useEffect } from 'react';
import {
  Users, UserPlus, ShieldAlert, Check, X, Shield, Trash2,
  Search, Loader2, ShieldCheck, Mail, ArrowUpCircle, ArrowDownCircle, ChevronDown
} from 'lucide-react';
import toast from 'react-hot-toast';
import axiosInstance from '../api/axiosInstance';
import { getUploadUrl } from '../utils/mediaUrl';
import { useAuth } from '../hooks/useAuth';

const ROLE_LEVEL = { warga: 1, admin: 2, superadmin: 3 };
const ROLE_LABEL = { warga: 'Warga', admin: 'Admin Petugas', superadmin: 'Super Admin' };
const ROLE_OPTIONS = ['warga', 'admin', 'superadmin'];

export const SuperAdminAkun = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [formData, setFormData] = useState({ name: '', email: '', password: '', phone: '', role: 'admin' });
  const [submitting, setSubmitting] = useState(false);
  const [roleChangingId, setRoleChangingId] = useState(null);
  const [openRoleDropdown, setOpenRoleDropdown] = useState(null);

  const fetchUsers = async () => {
    try {
      const response = await axiosInstance.get('/superadmin/users');
      setUsers(response.data.data);
    } catch (error) {
      toast.error('Gagal mengambil daftar pengguna');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Cek apakah role user bisa diubah oleh current user
  // Original superadmin → bebas, kecuali sesama original superadmin dan diri sendiri
  // Non-original superadmin → tidak bisa ubah admin/superadmin original
  const currentUserIsOriginalSuperAdmin = currentUser?.role === 'superadmin' && currentUser?.promoted_from === null;

  const canChangeRole = (u) => {
    if (u.id === currentUser?.id) return false; // diri sendiri tidak bisa
    const targetIsOriginalSuperAdmin = u.promoted_from === null && u.role === 'superadmin';
    if (currentUserIsOriginalSuperAdmin) {
      // Original superadmin bebas, kecuali sesama original superadmin
      return !targetIsOriginalSuperAdmin;
    }
    // Non-original: tidak bisa ubah admin/superadmin original
    const targetIsOriginal = u.promoted_from === null && (u.role === 'admin' || u.role === 'superadmin');
    return !targetIsOriginal;
  };

  // Dapatkan opsi role yang tersedia untuk user tertentu
  const getAvailableRoles = (u) => {
    return ROLE_OPTIONS.filter(r => r !== u.role);
  };

  const handleChangeRole = async (id, newRole, name) => {
    setRoleChangingId(id);
    setOpenRoleDropdown(null);
    try {
      await axiosInstance.patch(`/superadmin/users/${id}/role`, { new_role: newRole });
      const isPromote = ROLE_LEVEL[newRole] > ROLE_LEVEL[users.find(u => u.id === id)?.role];
      toast.success(`Role ${name} berhasil ${isPromote ? 'ditingkatkan' : 'diubah'} menjadi ${ROLE_LABEL[newRole]}!`);
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Gagal mengubah role');
    } finally {
      setRoleChangingId(null);
    }
  };

  const toggleStatus = async (id, currentStatus, name) => {
    try {
      await axiosInstance.patch(`/superadmin/users/${id}/status`);
      const nextStatus = currentStatus === 'aktif' ? 'non-aktif' : 'aktif';
      toast.success(`Akun ${name} berhasil ${nextStatus === 'aktif' ? 'dipulihkan' : 'dinonaktifkan'}!`);
      fetchUsers();
    } catch (error) {
      toast.error('Gagal mengubah status akun');
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Hapus akun ${name} secara permanen? Tindakan ini tidak dapat dibatalkan.`)) {
      try {
        await axiosInstance.delete(`/superadmin/users/${id}`);
        toast.success(`Akun ${name} telah dihapus.`);
        fetchUsers();
      } catch (error) {
        toast.error('Gagal menghapus akun');
      }
    }
  };

  const handleAddAdmin = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await axiosInstance.post('/superadmin/users/admin', formData);
      const roleLabel = formData.role === 'superadmin' ? 'Super Admin' : 'Admin Petugas';
      toast.success(`${roleLabel} baru berhasil ditambahkan!`);
      setIsModalOpen(false);
      setFormData({ name: '', email: '', password: '', phone: '', role: 'admin' });
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Gagal menambah admin');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredUsers = users.filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold font-display text-text-main flex items-center gap-1.5">
            <Users className="h-5 w-5 text-purple-600" /> Manajemen Akun Pengguna
          </h2>
          <p className="text-xs text-text-muted">Kelola akun, status, dan hak akses role pengguna sistem</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-full bg-purple-600 hover:bg-purple-700 px-6 py-2.5 text-xs font-black text-white shadow-lg transition-all self-start sm:self-auto uppercase tracking-widest"
        >
          <UserPlus className="h-4 w-4" />
          Registrasi Petugas
        </button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
          <input
            type="text"
            placeholder="Cari nama atau email pengguna..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-bg-card border border-border-custom rounded-xl text-xs focus:ring-1 focus:ring-purple-500 focus:outline-none"
          />
        </div>
        <div className="flex gap-2">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-4 py-2.5 bg-bg-card border border-border-custom rounded-xl text-xs font-bold text-text-main focus:outline-none"
          >
            <option value="all">Semua Role</option>
            <option value="warga">Warga</option>
            <option value="admin">Admin Petugas</option>
            <option value="superadmin">Super Admin</option>
          </select>
        </div>
      </div>

      <div className="rounded-xl border border-border-custom bg-bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border-custom text-xs font-bold text-text-muted uppercase bg-slate-50/50 dark:bg-slate-900/50 tracking-wider">
                <th className="p-4">Nama Pengguna</th>
                <th className="p-4">Email</th>
                <th className="p-4">Role / Hak Akses</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Tindakan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-custom text-sm">
              {filteredUsers.map((u) => {
                const isOriginal = u.promoted_from === null && (u.role === 'admin' || u.role === 'superadmin');
                const availableRoles = getAvailableRoles(u);
                return (
                  <tr key={u.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors group">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full overflow-hidden flex items-center justify-center font-black text-sm shrink-0 border-2 border-border-custom bg-bg-app">
                          {u.avatar ? (
                            <img
                              key={u.avatar}
                              src={getUploadUrl(u.avatar)}
                              alt={u.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <span className={u.role === 'superadmin' ? 'text-purple-600' : u.role === 'admin' ? 'text-blue-600' : 'text-primary'}>
                              {u.name?.charAt(0).toUpperCase()}
                            </span>
                          )}
                        </div>
                        <div>
                          <span className="font-black text-text-main leading-tight block">{u.name}</span>
                          {isOriginal && (
                            <span className="text-[9px] font-black text-amber-600 bg-amber-50 dark:bg-amber-950/20 px-1.5 py-0.5 rounded uppercase tracking-wider">
                              Original
                            </span>
                          )}
                          {u.promoted_from && (
                            <span className="text-[9px] font-black text-blue-500 bg-blue-50 dark:bg-blue-950/20 px-1.5 py-0.5 rounded uppercase tracking-wider">
                              Dipromosikan
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-text-muted font-bold text-xs">{u.email}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-wider
                          ${u.role === 'admin' ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/20' :
                            u.role === 'superadmin' ? 'bg-purple-50 text-purple-600 dark:bg-purple-950/20' :
                              'bg-teal-50 text-primary dark:bg-teal-950/20'}
                        `}>
                          {u.role === 'admin' ? <Shield size={10} /> : u.role === 'superadmin' ? <ShieldCheck size={10} /> : <Users size={10} />}
                          {u.role}
                        </span>

                        {/* Role Change Dropdown */}
                        {canChangeRole(u) && u.id !== currentUser?.id && (
                          <div className="relative">
                            <button
                              onClick={() => setOpenRoleDropdown(openRoleDropdown === u.id ? null : u.id)}
                              disabled={roleChangingId === u.id}
                              className="p-1 rounded-lg hover:bg-bg-app text-text-muted hover:text-purple-600 transition-colors opacity-0 group-hover:opacity-100"
                              title="Ubah Role"
                            >
                              {roleChangingId === u.id
                                ? <Loader2 size={14} className="animate-spin" />
                                : <ChevronDown size={14} />
                              }
                            </button>
                            {openRoleDropdown === u.id && (
                              <>
                                <div className="fixed inset-0 z-10" onClick={() => setOpenRoleDropdown(null)} />
                                <div className="absolute left-0 top-full mt-1 w-44 bg-bg-card rounded-xl shadow-xl border border-border-custom overflow-hidden z-20 py-1">
                                  <p className="text-[9px] font-black text-text-muted uppercase tracking-widest px-3 py-2 border-b border-border-custom">
                                    Ubah role ke:
                                  </p>
                                  {availableRoles.map(role => {
                                    const isUpgrade = ROLE_LEVEL[role] > ROLE_LEVEL[u.role];
                                    return (
                                      <button
                                        key={role}
                                        onClick={() => handleChangeRole(u.id, role, u.name)}
                                        className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold hover:bg-bg-app transition-colors text-left"
                                      >
                                        {isUpgrade
                                          ? <ArrowUpCircle size={14} className="text-emerald-500 shrink-0" />
                                          : <ArrowDownCircle size={14} className="text-rose-500 shrink-0" />
                                        }
                                        <span className={isUpgrade ? 'text-emerald-600' : 'text-rose-600'}>
                                          {ROLE_LABEL[role]}
                                        </span>
                                      </button>
                                    );
                                  })}
                                </div>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase
                        ${u.status === 'aktif' ? 'text-emerald-500' : 'text-rose-500'}
                      `}>
                        <span className={`h-1.5 w-1.5 rounded-full mr-1.5 ${u.status === 'aktif' ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                        {u.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        {/* Toggle Status (blokir / pulihkan) */}
                        {u.id !== currentUser?.id && (
                          <button
                            onClick={() => toggleStatus(u.id, u.status, u.name)}
                            className={`p-2 rounded-lg border transition-all
                              ${u.status === 'aktif'
                                ? 'bg-rose-50 hover:bg-rose-100 text-rose-600 border-rose-200'
                                : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-600 border-emerald-200'
                              }
                            `}
                            title={u.status === 'aktif' ? 'Blokir Akun' : 'Pulihkan Akun'}
                          >
                            {u.status === 'aktif' ? <X size={14} /> : <Check size={14} />}
                          </button>
                        )}
                        {/* Hapus — tidak bisa hapus superadmin original dan diri sendiri */}
                        {u.role !== 'superadmin' && u.id !== currentUser?.id && (
                          <button
                            onClick={() => handleDelete(u.id, u.name)}
                            className="p-2 bg-slate-50 hover:bg-rose-600 hover:text-white text-text-muted border border-border-custom rounded-lg transition-all"
                            title="Hapus Permanen"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {loading && (
                <tr>
                  <td colSpan="5" className="p-10 text-center">
                    <Loader2 className="h-6 w-6 animate-spin mx-auto text-purple-600" />
                    <p className="mt-2 text-xs font-bold text-text-muted italic">Mensinkronkan basis data pengguna...</p>
                  </td>
                </tr>
              )}
              {!loading && filteredUsers.length === 0 && (
                <tr>
                  <td colSpan="5" className="p-10 text-center text-xs font-bold text-text-muted">
                    Tidak ada pengguna yang ditemukan dengan filter tersebut.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Add Admin */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-bg-card border border-border-custom w-full max-w-md rounded-3xl overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-border-custom bg-purple-600 text-white flex justify-between items-center">
              <div>
                <h3 className="font-black tracking-tight text-lg">Registrasi Petugas Baru</h3>
                <p className="text-[10px] font-bold text-purple-100 uppercase tracking-widest">
                  {formData.role === 'superadmin' ? 'Mendaftarkan Super Admin Baru' : 'Mendaftarkan Admin Petugas Baru'}
                </p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white/20 rounded-full transition-colors">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAddAdmin} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-text-muted uppercase tracking-widest ml-1">Nama Lengkap</label>
                <div className="relative">
                  <Users className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={16} />
                  <input
                    type="text" required
                    className="w-full bg-bg-app border border-border-custom rounded-2xl py-3 pl-10 pr-4 text-xs font-bold text-text-main focus:outline-none focus:ring-1 focus:ring-purple-500"
                    placeholder="Nama lengkap petugas..."
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-text-muted uppercase tracking-widest ml-1">Email Dinas</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={16} />
                  <input
                    type="email" required
                    className="w-full bg-bg-app border border-border-custom rounded-2xl py-3 pl-10 pr-4 text-xs font-bold text-text-main focus:outline-none focus:ring-1 focus:ring-purple-500"
                    placeholder="email@surga.go.id"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-text-muted uppercase tracking-widest ml-1">Password Akses</label>
                <div className="relative">
                  <ShieldAlert className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={16} />
                  <input
                    type="password" required
                    className="w-full bg-bg-app border border-border-custom rounded-2xl py-3 pl-10 pr-4 text-xs font-bold text-text-main focus:outline-none focus:ring-1 focus:ring-purple-500"
                    placeholder="Minimal 6 karakter..."
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  />
                </div>
              </div>

              {/* Pilihan Role */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-text-muted uppercase tracking-widest ml-1">Level Akses</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, role: 'admin' })}
                    className={`flex items-center gap-2 px-4 py-3 rounded-2xl border-2 text-xs font-black transition-all ${
                      formData.role === 'admin'
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/20 text-blue-600'
                        : 'border-border-custom text-text-muted hover:border-blue-400'
                    }`}
                  >
                    <Shield size={14} />
                    Admin Petugas
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, role: 'superadmin' })}
                    className={`flex items-center gap-2 px-4 py-3 rounded-2xl border-2 text-xs font-black transition-all ${
                      formData.role === 'superadmin'
                        ? 'border-purple-500 bg-purple-50 dark:bg-purple-950/20 text-purple-600'
                        : 'border-border-custom text-text-muted hover:border-purple-400'
                    }`}
                  >
                    <ShieldCheck size={14} />
                    Super Admin
                  </button>
                </div>
                {formData.role === 'superadmin' && (
                  <p className="text-[10px] text-amber-600 bg-amber-50 dark:bg-amber-950/20 px-3 py-1.5 rounded-lg border border-amber-200 dark:border-amber-900/30">
                    ⚠️ Super Admin yang didaftarkan di sini bukan "original" dan dapat diubah rolenya oleh Super Admin original.
                  </p>
                )}
              </div>
              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-3 border border-border-custom rounded-2xl text-xs font-black text-text-muted hover:bg-bg-app transition-all"
                >
                  BATAL
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 px-4 py-3 bg-purple-600 text-white rounded-2xl text-xs font-black shadow-lg shadow-purple-600/20 hover:bg-purple-700 transition-all flex items-center justify-center gap-2"
                >
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check size={14} />}
                  {submitting ? 'MENYIMPAN...' : `DAFTARKAN ${formData.role === 'superadmin' ? 'SUPER ADMIN' : 'ADMIN'}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default SuperAdminAkun;
