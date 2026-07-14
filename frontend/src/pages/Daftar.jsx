import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Megaphone, ShieldCheck, CheckCircle2, ChevronRight, User, Mail, Phone, Lock, CreditCard } from 'lucide-react';
import axiosInstance from '../api/axiosInstance';

export const Daftar = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState('');
  const [currentOtp, setCurrentOtp] = useState('');
  const [wilayahGrouped, setWilayahGrouped] = useState({});
  const [availableRT, setAvailableRT] = useState([]);

  // Fetch dynamic RT/RW from backend on mount
  useEffect(() => {
    const fetchWilayah = async () => {
      try {
        const res = await axiosInstance.get('/wilayah');
        setWilayahGrouped(res.data.data.grouped || {});
      } catch {
        // Fallback to empty; user will see empty dropdown
      }
    };
    fetchWilayah();
  }, []);

  // Update available RT when RW changes
  const handleRWChange = (e) => {
    const selectedRW = e.target.value;
    setFormData({ ...formData, rw: selectedRW, rt: '' });
    setAvailableRT(wilayahGrouped[selectedRW] || []);
  };

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    nik: '',
    rw: '',
    rt: '',
    address: ''
  });
  const [otp, setOtp] = useState(['', '', '', '', '', '']);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleOtpChange = (index, value) => {
    if (value.length <= 1 && /^\d*$/.test(value)) {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);
      if (value && index < 5) {
        document.getElementById(`otp-${index + 1}`)?.focus();
      }
    }
  };

  const handleNextStep = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.phone || !formData.password || !formData.nik) {
      toast.error('Harap isi semua kolom data diri!');
      return;
    }
    setLoading(true);
    try {
      // Step 1: Call daftar API to get OTP
      const response = await axiosInstance.post('/auth/daftar', {
        ...formData,
        role: 'warga'
      });
      setRegisteredEmail(formData.email);
      setCurrentOtp(response.data.data.otp); // Save OTP from response
      toast.success('Berhasil! Kode OTP Anda: ' + response.data.data.otp);
      setStep(2);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Terjadi kesalahan saat mendaftar');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const otpCode = otp.join('');
    if (!otpCode || otpCode.length !== 6) {
      toast.error('Harap masukkan kode OTP yang lengkap!');
      return;
    }
    if (!formData.rw || !formData.rt || !formData.address) {
      toast.error('Harap isi semua data tambahan!');
      return;
    }
    setLoading(true);
    try {
      // Step 2: Call verify OTP API with rw, rt, address
      await axiosInstance.post('/auth/verify-otp', {
        email: registeredEmail,
        otp: otpCode,
        rw: formData.rw,
        rt: formData.rt,
        address: formData.address
      });
      toast.success('Verifikasi berhasil! Akun Anda sudah aktif.');
      navigate('/login');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Terjadi kesalahan saat verifikasi');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-bg-app transition-colors">
      {/* Left Column - Hero Side */}
      <div className="hidden lg:flex lg:w-[40%] bg-gradient-to-b from-[#1A1A2E] via-[#0F3460] to-[#2DB8A8] p-12 flex-col justify-center items-center text-white text-center relative overflow-hidden">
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
      <div className="w-full lg:w-[60%] flex flex-col items-center justify-center p-6 md:p-12 relative">
        {/* Stepper Header */}
        <div className="w-full max-w-md mb-8 flex items-center justify-between relative px-2">
          <div className="flex flex-col items-center gap-2 z-10 transition-all duration-500">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ring-4 transition-all ${step >= 1 ? 'bg-primary text-btn-solid-text ring-primary/20' : 'bg-bg-app text-text-muted ring-bg-card'
              }`}>
              {step > 1 ? <CheckCircle2 size={16} /> : '1'}
            </div>
            <span className={`text-[10px] font-bold uppercase tracking-wider ${step >= 1 ? 'text-text-main' : 'text-text-muted'}`}>Data Diri</span>
          </div>
          <div className={`absolute top-4 left-0 w-full h-0.5 -z-0 transition-all duration-1000 ${step > 1 ? 'bg-primary' : 'bg-border-custom'}`}></div>
          <div className="flex flex-col items-center gap-2 z-10">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ring-4 transition-all ${step === 2 ? 'bg-primary text-btn-solid-text ring-primary/20' : 'bg-bg-app text-text-muted ring-bg-card'
              }`}>
              2
            </div>
            <span className={`text-[10px] font-bold uppercase tracking-wider ${step === 2 ? 'text-text-main' : 'text-text-muted'}`}>Verifikasi</span>
          </div>
        </div>

        <div className="w-full max-w-md bg-bg-card rounded-3xl p-8 md:p-10 shadow-xl border border-border-custom animate-fade-in">
          {step === 1 ? (
            <div className="space-y-6">
              <div className="text-center space-y-2 mb-8">
                <h2 className="text-3xl font-black text-text-main font-display">Buat Akun</h2>
                <p className="text-text-muted text-sm leading-relaxed text-center">Bergabung dengan ribuan warga terjaga.</p>
              </div>
              <form onSubmit={handleNextStep} className="space-y-4">
                <div className="space-y-1.5 cursor-default">
                  <label className="text-[10px] font-black text-text-muted uppercase tracking-widest pl-1">Nama Lengkap</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-text-muted group-focus-within:text-primary transition-colors"><User size={16} /></div>
                    <input name="name" value={formData.name} onChange={handleChange} required placeholder="Budi Santoso" className="w-full pl-10 pr-4 py-3 bg-bg-app border border-border-custom rounded-xl text-sm focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all text-text-main" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-text-muted uppercase tracking-widest pl-1">NIK (16 Digit)</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-text-muted group-focus-within:text-primary transition-colors"><CreditCard size={16} /></div>
                    <input name="nik" maxLength={16} value={formData.nik} onChange={(e) => setFormData({ ...formData, nik: e.target.value.replace(/\D/g, '') })} required placeholder="3201xxxxxxxxxxxx" className="w-full pl-10 pr-4 py-3 bg-bg-app border border-border-custom rounded-xl text-sm focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all text-text-main" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-text-muted uppercase tracking-widest pl-1">Email</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-text-muted group-focus-within:text-primary transition-colors"><Mail size={16} /></div>
                      <input name="email" type="email" value={formData.email} onChange={handleChange} required placeholder="budi@warga.com" className="w-full pl-10 pr-4 py-3 bg-bg-app border border-border-custom rounded-xl text-sm focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all text-text-main" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-text-muted uppercase tracking-widest pl-1">Nomor HP</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-text-muted group-focus-within:text-primary transition-colors"><Phone size={16} /></div>
                      <input name="phone" value={formData.phone} onChange={handleChange} required placeholder="08xxxxxxxxxx" className="w-full pl-10 pr-4 py-3 bg-bg-app border border-border-custom rounded-xl text-sm focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all text-text-main" />
                    </div>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-text-muted uppercase tracking-widest pl-1">Kata Sandi</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-text-muted group-focus-within:text-primary transition-colors"><Lock size={16} /></div>
                    <input name="password" type="password" value={formData.password} onChange={handleChange} required placeholder="••••••••" className="w-full pl-10 pr-4 py-3 bg-bg-app border border-border-custom rounded-xl text-sm focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all text-text-main" />
                  </div>
                </div>
                <button type="submit" className="w-full py-4 mt-4 bg-btn-solid-bg hover:bg-btn-solid-hover text-btn-solid-text font-black rounded-xl shadow-lg shadow-teal transition-all flex items-center justify-center gap-2 group transform active:scale-95">
                  Lanjut ke Verifikasi <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </button>
              </form>
            </div>
          ) : (
            <div className="space-y-6 animate-slide-up">
              <div className="text-center space-y-2 mb-8">
                <button onClick={() => setStep(1)} className="text-[10px] font-black text-text-muted hover:text-text-main uppercase tracking-widest flex items-center gap-1 mx-auto mb-2">← Kembali</button>
                <h2 className="text-3xl font-black text-text-main font-display">Verifikasi Akun</h2>
                <p className="text-text-muted text-sm leading-relaxed text-center">Satu langkah lagi untuk bergabung bersama kami.</p>
                {/* Display OTP clearly for testing! */}
                {currentOtp && (
                  <div className="mt-4 p-4 bg-primary/10 rounded-xl border border-primary/20">
                    <p className="text-xs text-text-muted mb-1">Kode OTP Anda:</p>
                    <p className="text-2xl font-black text-primary">{currentOtp}</p>
                    <button
                      type="button"
                      onClick={() => {
                        // Auto-fill OTP
                        const otpDigits = currentOtp.split('');
                        setOtp(otpDigits);
                      }}
                      className="mt-2 text-xs font-bold text-primary hover:underline"
                    >
                      Klik untuk mengisi otomatis
                    </button>
                  </div>
                )}
              </div>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-3">
                  <label className="text-xs font-bold text-text-muted uppercase tracking-wider block pl-1">Kode OTP</label>
                  <div className="flex justify-between gap-2">
                    {otp.map((digit, idx) => (
                      <input key={idx} id={`otp-${idx}`} type="text" maxLength={1} value={digit} onChange={(e) => handleOtpChange(idx, e.target.value)} className="w-full h-12 text-center bg-bg-app border border-border-custom rounded-xl text-lg font-black text-text-main focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all" />
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-text-muted uppercase tracking-widest pl-1">RW</label>
                    <select name="rw" value={formData.rw} onChange={handleRWChange} required className="w-full px-4 py-3 bg-bg-app border border-border-custom rounded-xl text-sm focus:outline-none focus:border-primary appearance-none cursor-pointer text-text-main">
                      <option value="">-- Pilih RW --</option>
                      {Object.keys(wilayahGrouped).sort().map(rw => (
                        <option key={rw} value={rw}>RW {rw}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-text-muted uppercase tracking-widest pl-1">RT</label>
                    <select name="rt" value={formData.rt} onChange={handleChange} required disabled={!formData.rw} className="w-full px-4 py-3 bg-bg-app border border-border-custom rounded-xl text-sm focus:outline-none focus:border-primary appearance-none cursor-pointer text-text-main disabled:opacity-50">
                      <option value="">-- Pilih RT --</option>
                      {availableRT.sort().map(rt => (
                        <option key={rt} value={rt}>RT {rt}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-text-muted uppercase tracking-widest pl-1">Alamat Lengkap</label>
                  <textarea name="address" value={formData.address} onChange={handleChange} required placeholder="Jl. Melati No. 12, Blok A" className="w-full px-4 py-3 bg-bg-app border border-border-custom rounded-xl text-sm focus:outline-none focus:border-primary min-h-[80px] resize-none text-text-main"></textarea>
                </div>
                <label className="flex items-start gap-3 cursor-pointer group">
                  <div className="mt-1 relative flex items-center">
                    <input type="checkbox" required className="peer sr-only" />
                    <div className="h-4 w-4 bg-bg-app border-2 border-border-custom rounded group-hover:border-primary peer-checked:bg-primary peer-checked:border-primary transition-all"></div>
                    <ShieldCheck size={12} className="absolute text-white scale-0 peer-checked:scale-100 left-0.5 transition-transform" />
                  </div>
                  <span className="text-[10px] font-bold text-text-muted leading-relaxed">Saya setuju dengan S&K dan Kebijakan Privasi SURGA.</span>
                </label>
                <button type="submit" disabled={loading} className="w-full py-4 bg-btn-solid-bg hover:bg-btn-solid-hover text-btn-solid-text font-black rounded-xl shadow-lg shadow-teal transition-all transform active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2">
                  {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : <>Daftar Sekarang <CheckCircle2 size={18} /></>}
                </button>
              </form>
            </div>
          )}
          <div className="pt-6 text-center">
            <p className="text-sm text-text-muted font-semibold">Sudah punya akun? <Link to="/login" className="text-primary font-black hover:underline">Masuk ke SURGA</Link></p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Daftar;
