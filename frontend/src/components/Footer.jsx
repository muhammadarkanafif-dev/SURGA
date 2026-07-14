import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, Globe, Share2 } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-[#1A1A2E] text-white py-16">
      <div className="container mx-auto px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
        {/* Brand Column */}
        <div className="space-y-6">
          <h2 className="text-2xl font-black font-display tracking-tight hover:text-[#56DFCF] transition-colors cursor-default">
            SuaraWarga
          </h2>
          <p className="text-white/50 text-sm leading-relaxed max-w-xs font-body">
            Platform aspirasi dan pengaduan warga digital untuk lingkungan yang lebih baik, transparan, dan terpercaya.
          </p>
        </div>

        {/* Navigation Column */}
        <div className="space-y-6">
          <h3 className="text-sm font-black uppercase tracking-widest text-[#56DFCF]">Navigasi</h3>
          <ul className="space-y-3 text-sm text-white/50 font-bold">
            <li><Link to="/" className="hover:text-white transition-colors">Beranda</Link></li>
            <li><Link to="/laporan" className="hover:text-white transition-colors">Laporan Publik</Link></li>
            <li><Link to="/peta" className="hover:text-white transition-colors">Peta Sebaran</Link></li>
            <li><Link to="/tentang" className="hover:text-white transition-colors">Tentang Kami</Link></li>
          </ul>
        </div>

        {/* Help/Other Column */}
        <div className="space-y-6">
          <h3 className="text-sm font-black uppercase tracking-widest text-[#56DFCF]">Lainnya</h3>
          <ul className="space-y-3 text-sm text-white/50 font-bold">
            <li><Link to="/kontak" className="hover:text-white transition-colors">Tentang Kami</Link></li>
            <li><Link to="/kontak" className="hover:text-white transition-colors">Kontak Kami</Link></li>
            <li><Link to="/privasi" className="hover:text-white transition-colors">Kebijakan Privasi</Link></li>
          </ul>
        </div>

        {/* Contact/Social Column */}
        <div className="space-y-6">
          <div className="flex gap-4">
            <button className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-[#56DFCF] transition-colors group">
              <Globe size={18} className="text-white group-hover:text-[#1A1A2E]" />
            </button>
            <button className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-[#56DFCF] transition-colors group">
              <Share2 size={18} className="text-white group-hover:text-[#1A1A2E]" />
            </button>
          </div>
          <div className="pt-4">
            <p className="text-xs text-white/30 font-bold uppercase tracking-wider leading-relaxed">
              © 2024 SuaraWarga. Hak Cipta Dilindungi.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
