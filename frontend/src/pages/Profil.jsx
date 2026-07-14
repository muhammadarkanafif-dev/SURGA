import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { User, Shield, Key, Bell, Save, Loader2, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import axiosInstance from '../api/axiosInstance';
import { getUploadUrl } from '../utils/mediaUrl';

export const Profil = () => {
  const { user, updateUser } = useContext(AuthContext);
  const [name, setName] = useState(user?.name || '');
  const [password, setPassword] = useState('');
  const [avatar, setAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatar(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const formData = new FormData();
      if (name) formData.append('name', name);
      if (password) formData.append('password', password);
      if (avatar) formData.append('avatar', avatar);

      const response = await axiosInstance.put('/auth/update-profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      const updatedUser = response.data.data;
      updateUser(updatedUser);
      setAvatar(null);
      setAvatarPreview(null);
      setName(updatedUser.name || '');
      toast.success('Profil berhasil diperbarui!');
      setPassword('');
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error(error.response?.data?.message || 'Gagal memperbarui profil');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold font-display text-text-main">Profil & Pengaturan</h2>
        <p className="text-xs text-text-muted">Kelola kredensial akun dan preferensi pemberitahuan Anda</p>
      </div>

      <div className="rounded-xl border border-border-custom bg-bg-card p-6 shadow-sm">
        <form onSubmit={handleSave} className="space-y-5">
          <div className="flex items-center gap-6 pb-6 border-b border-border-custom">
            <div className="relative group/avatar">
              <div className="h-20 w-20 rounded-full overflow-hidden bg-primary-light flex items-center justify-center border-4 border-white dark:border-slate-800 shadow-md">
                {avatarPreview ? (
                  <img src={avatarPreview} alt="Preview" className="h-full w-full object-cover" />
                ) : user?.avatar ? (
                  <img
                    key={user.avatar}
                    src={getUploadUrl(user.avatar)}
                    alt="Avatar"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-primary font-black text-3xl">
                    {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                  </span>
                )}
              </div>
              <label className="absolute inset-0 flex items-center justify-center bg-black/40 text-white opacity-0 group-hover/avatar:opacity-100 transition-opacity cursor-pointer rounded-full">
                <input type="file" className="hidden" accept="image/*" onChange={handleAvatarChange} />
                <span className="text-[10px] font-black uppercase">Ubah</span>
              </label>
            </div>
            <div>
              <h3 className="text-xl font-black text-text-main tracking-tight">{user?.name}</h3>
              <p className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-lg inline-block border mt-1 ${
                user?.role === 'superadmin'
                  ? 'bg-purple-50 dark:bg-purple-950/20 text-purple-600 border-purple-200 dark:border-purple-900/30'
                  : user?.role === 'admin'
                  ? 'bg-blue-50 dark:bg-blue-950/20 text-blue-600 border-blue-200 dark:border-blue-900/30'
                  : 'bg-primary/10 text-primary border-primary/20'
              }`}>
                Akses: {user?.role}
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-text-muted uppercase mb-1">Nama Lengkap</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="block w-full rounded-lg border border-border-custom bg-slate-50 dark:bg-slate-900 py-3 px-3 text-sm focus:border-primary focus:outline-none text-text-main font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-text-muted uppercase mb-1">Alamat Email</label>
              <input
                type="email"
                readOnly
                defaultValue={user?.email}
                className="block w-full rounded-lg border border-border-custom bg-slate-100 dark:bg-slate-800 py-3 px-3 text-sm text-text-muted cursor-not-allowed focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-text-muted uppercase mb-1">Ubah Kata Sandi</label>
              <div className="relative group">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Kata sandi baru (kosongkan jika tidak ingin diubah)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full rounded-lg border border-border-custom bg-slate-50 dark:bg-slate-900 py-3 px-3 pr-12 text-sm focus:border-primary focus:outline-none text-text-main"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-text-muted hover:text-primary transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-border-custom flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-full bg-primary hover:bg-primary-hover px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
export default Profil;
