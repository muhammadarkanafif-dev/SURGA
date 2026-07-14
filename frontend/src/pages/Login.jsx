import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import toast from 'react-hot-toast';
import { Mail, Lock, LogIn, Eye, EyeOff, Megaphone, ShieldCheck, Chrome, User } from 'lucide-react';
import axiosInstance from '../api/axiosInstance';

export const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Harap isi semua kolom!');
      return;
    }

    setLoading(true);
    try {
      const response = await axiosInstance.post('/auth/login', { email, password });
      const { token, user } = response.data.data;
      login(token, user);
      toast.success('Login berhasil!');

      if (user.role === 'superadmin') navigate('/superadmin/dashboard');
      else if (user.role === 'admin') navigate('/admin/dashboard');
      else navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Terjadi kesalahan saat login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-bg-app">
      {/* Left Column - Hero Side */}
      <div className="hidden lg:flex lg:w-[40%] bg-gradient-to-b from-[#1A1A2E] via-[#0F3460] to-[#2DB8A8] p-12 flex-col justify-center items-center text-white text-center relative overflow-hidden">
        {/* Decorative Circles */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-32 -mt-32 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#56DFCF]/10 rounded-full -ml-32 -mb-32 blur-3xl"></div>

        <div className="relative z-10 space-y-8 max-w-sm">
          <div className="w-20 h-20 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center mx-auto border border-white/20 shadow-xl">
            <Megaphone size={40} className="text-[#56DFCF]" />
          </div>
          <div className="space-y-2">
            <h1 className="text-5xl font-black font-display tracking-tight">SURGA</h1>
            <div className="flex items-center justify-center gap-1.5 text-[#56DFCF] text-xs font-black uppercase tracking-widest">
              <ShieldCheck size={14} /> Terverifikasi
            </div>
          </div>
          <h2 className="text-3xl font-bold leading-tight">Suaramu, Aksi Nyata</h2>
          <p className="text-white/60 text-sm leading-relaxed">
            Platform kolaborasi warga untuk lingkungan yang lebih aman dan terpercaya.
          </p>
        </div>
      </div>

      {/* Right Column - Form Side */}
      <div className="w-full lg:w-[60%] flex items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-md bg-bg-card rounded-3xl p-8 md:p-12 shadow-xl border border-border-custom animate-fade-in">
          <div className="text-center space-y-2 mb-10">
            <h2 className="text-3xl font-black text-text-main font-display">Selamat Datang</h2>
            <p className="text-text-muted text-sm">Silakan masuk ke akun SURGA Anda</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email/Phone Input */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-text-muted uppercase tracking-wider">Nomor HP atau Email</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <User size={18} className="text-text-muted group-focus-within:text-primary transition-colors" />
                </div>
                <input
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Contoh: 08123456789 atau email@anda.com"
                  className="w-full pl-11 pr-4 py-3.5 bg-bg-app border border-border-custom rounded-xl text-sm focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all text-text-main"
                  required
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-text-muted uppercase tracking-wider">Kata Sandi</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock size={18} className="text-text-muted group-focus-within:text-primary transition-colors" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  className="w-full pl-11 pr-12 py-3.5 bg-bg-app border border-border-custom rounded-xl text-sm focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all text-text-main"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-text-muted hover:text-text-main transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Remember & Forgot */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer group">
                <div className="relative flex items-center">
                  <input type="checkbox" className="peer sr-only" />
                  <div className="h-5 w-5 bg-bg-app border-2 border-border-custom rounded group-hover:border-primary peer-checked:bg-primary peer-checked:border-primary transition-all"></div>
                  <ShieldCheck size={14} className="absolute text-white scale-0 peer-checked:scale-100 left-0.5 transition-transform" />
                </div>
                <span className="text-sm font-semibold text-text-muted">Ingat Saya</span>
              </label>
              <Link to="/reset-password" title="Lupa Password?" className="text-sm font-bold text-primary hover:opacity-80">
                Lupa Password?
              </Link>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-btn-solid-bg hover:bg-btn-solid-hover text-btn-solid-text font-black rounded-xl shadow-lg shadow-teal transition-all transform active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                'Masuk Ke Akun'
              )}
            </button>

            {/* Divider */}
            <div className="relative py-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border-custom"></div>
              </div>
              <div className="relative flex justify-center text-xs font-bold uppercase">
                <span className="bg-bg-card px-4 text-text-muted">Atau</span>
              </div>
            </div>

            {/* Google Login */}
            <button
              type="button"
              className="w-full py-4 bg-bg-card border-2 border-border-custom hover:bg-bg-app text-text-muted font-bold rounded-xl transition-all flex items-center justify-center gap-3"
            >
              <Chrome size={20} className="text-[#EF4444]" />
              Masuk dengan Google
            </button>

            {/* Footer Links */}
            <div className="pt-6 text-center">
              <p className="text-sm text-text-muted font-semibold">
                Belum memiliki akun?{' '}
                <Link to="/daftar" className="text-primary font-black hover:underline underline-offset-4">
                  Daftar Sekarang
                </Link>
              </p>
            </div>

            {/* Info Badge */}
            <div className="mt-8 p-3 bg-bg-app rounded-xl flex items-center justify-center gap-2 text-[10px] font-bold text-text-muted uppercase tracking-widest">
              <div className="w-4 h-4 rounded-full bg-bg-card flex items-center justify-center">
                <ShieldCheck size={10} className="text-primary" />
              </div>
              Khusus warga RW terdaftar
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
