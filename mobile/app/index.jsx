import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, StyleSheet,
  Image, ActivityIndicator, FlatList
} from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../src/context/AuthContext';
import { getSemuaLaporanApi } from '../src/api/laporanApi';
import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import socket from '../src/socket/socketClient';
import { getUploadUrl } from '../src/utils/mediaUrl';
import { STATUS_CONFIG } from '../src/constants/theme';

// Design tokens — konsisten dengan web Figma
const C = {
  bg: '#0F1117',
  bgCard: '#1A1A2E',
  bgCardAlt: '#16213E',
  primary: '#56DFCF',
  primaryDark: '#2DB8A8',
  primaryAlpha: 'rgba(86,223,207,0.15)',
  white: '#FFFFFF',
  textMain: '#E2E8F0',
  textMuted: '#94A3B8',
  textSub: '#CBD5E1',
  border: '#2A2A4A',
  heroGrad1: '#1A1A2E',
  heroGrad2: '#0F3460',
};

const FEATURES = [
  { icon: 'location-outline', title: 'Lokasi GPS', desc: 'Penentuan lokasi laporan otomatis yang akurat menggunakan koordinat GPS.' },
  { icon: 'camera-outline', title: 'Buat Laporan Baru', desc: 'Lampirkan bukti foto langsung dari kamera untuk bukti yang jelas.' },
  { icon: 'notifications-outline', title: 'Notifikasi', desc: 'Pembaruan status laporan secara langsung setiap ada progres dari admin.' },
  { icon: 'pulse-outline', title: 'Status Online', desc: 'Pantau apakah petugas sedang bertugas untuk ekspektasi penyelesaian.' },
  { icon: 'map-outline', title: 'Peta Sebaran', desc: 'Visualisasi laporan di seluruh wilayah RW dalam peta interaktif.' },
  { icon: 'shield-checkmark-outline', title: 'Terverifikasi', desc: 'Hanya warga terdaftar yang bisa melapor, menjamin validitas platform.' },
];


export default function LandingPage() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isAuthenticated, user } = useAuth();
  const [laporan, setLaporan] = useState([]);
  const [loadingLaporan, setLoadingLaporan] = useState(true);

  useEffect(() => {
    if (isAuthenticated && user?.role === 'warga') {
      router.replace('/(warga)/dashboard');
    }
  }, [isAuthenticated, user]);

  const fetchLaporan = useCallback(async () => {
    try {
      const res = await getSemuaLaporanApi({ limit: 3 });
      setLaporan((res.data?.data || []).slice(0, 3));
    } catch (e) { }
    finally { setLoadingLaporan(false); }
  }, []);

  useEffect(() => { fetchLaporan(); }, [fetchLaporan]);

  // Socket for realtime updates
  useEffect(() => {
    if (!socket.connected) socket.connect();

    const handleNewReport = (newReport) => {
      setLaporan(prev => [newReport, ...prev].slice(0, 3));
    };

    socket.on('new_report', handleNewReport);

    return () => {
      socket.off('new_report', handleNewReport);
    };
  }, []);

  const statusCfg = (status) => STATUS_CONFIG[status] || STATUS_CONFIG.menunggu;

  return (
    <ScrollView
      style={s.container}
      contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
      showsVerticalScrollIndicator={false}
    >
      <StatusBar style="light" />

      {/* ── HERO SECTION ── */}
      <View style={[s.hero, { paddingTop: insets.top + 12 }]}>
        {/* Navbar */}
        <View style={s.navbar}>
          <View style={s.logoRow}>
            <View style={s.logoBox}>
              <Ionicons name="megaphone" size={18} color={C.primary} />
            </View>
            <View>
              <Text style={s.logoText}>SURGA</Text>
              <Text style={s.logoTagline}>SuaraWarga</Text>
            </View>
          </View>
          <View style={s.navRight}>
            <TouchableOpacity onPress={() => router.push('/laporan')} style={s.navLink}>
              <Text style={s.navLinkText}>Laporan Publik</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.push('/(auth)/login')} style={s.masukBtn}>
              <Text style={s.masukText}>Masuk</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Badge */}
        <View style={s.heroBadge}>
          <View style={s.heroBadgeDot} />
          <Text style={s.heroBadgeText}>Platform Resmi Pengaduan RW</Text>
        </View>

        {/* Headline */}
        <Text style={s.heroTitle}>
          {'Suaramu,\n'}
          <Text style={s.heroTitleAccent}>Aksi Nyata</Text>
        </Text>
        <Text style={s.heroSubtitle}>
          Platform digital terpadu untuk pengaduan, pengelolaan, dan aspirasi warga secara transparan, aku-ratif, dan real-time.
        </Text>

        {/* CTA Row */}
        <View style={s.ctaRow}>
          <TouchableOpacity
            onPress={() => router.push('/(auth)/login')}
            style={s.ctaPrimary}
          >
            <Text style={s.ctaPrimaryText}>Laporan Sekarang</Text>
            <Ionicons name="chevron-forward" size={16} color={C.bg} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => router.push('/laporan')}
            style={s.ctaSecondary}
          >
            <Text style={s.ctaSecondaryText}>Daftar Laporan Publik</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ── FITUR UTAMA ── */}
      <View style={s.section}>
        <Text style={s.sectionTitle}>Fitur Utama SuaraWarga</Text>
        <Text style={s.sectionSub}>
          Dirancang untuk memudahkan koordinasi antara warga dan pengurus lingkungan dengan teknologi terkini.
        </Text>
        <View style={s.featuresGrid}>
          {FEATURES.map((f) => (
            <View key={f.title} style={s.featureCard}>
              <View style={s.featureIconWrap}>
                <Ionicons name={f.icon} size={22} color={C.primary} />
              </View>
              <Text style={s.featureTitle}>{f.title}</Text>
              <Text style={s.featureDesc}>{f.desc}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* ── LAPORAN TERKINI ── */}
      <View style={s.section}>
        <View style={s.sectionHeaderRow}>
          <View>
            <Text style={s.sectionTitle}>Laporan Terkini Warga</Text>
            <Text style={s.sectionSub}>Transparansi aduan dari berbagai wilayah RW saat ini.</Text>
          </View>
          <TouchableOpacity onPress={() => router.push('/laporan')} style={s.seeAllBtn}>
            <Text style={s.seeAllText}>Lihat Semua</Text>
            <Ionicons name="chevron-forward" size={14} color={C.primary} />
          </TouchableOpacity>
        </View>

        {loadingLaporan ? (
          <View style={s.loadingWrap}>
            <ActivityIndicator color={C.primary} />
          </View>
        ) : laporan.length === 0 ? (
          <View style={s.emptyCard}>
            <Text style={s.emptyText}>Belum ada laporan publik tersedia.</Text>
          </View>
        ) : (
          laporan.map((item) => {
            const cfg = statusCfg(item.status);
            return (
              <TouchableOpacity
                key={item.id}
                onPress={() => router.push(`/laporan/${item.id}`)}
                style={s.laporanCard}
                activeOpacity={0.85}
              >
                {item.foto ? (
                  <Image
                    source={{ uri: getUploadUrl(item.foto) }}
                    style={s.laporanFoto}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={[s.laporanFoto, s.laporanFotoPlaceholder]}>
                    <Ionicons name="image-outline" size={32} color={C.textMuted} />
                  </View>
                )}
                <View style={s.laporanBody}>
                  <View style={s.laporanTop}>
                    <View style={[s.statusBadge, { backgroundColor: cfg.bg }]}>
                      <Text style={[s.statusText, { color: cfg.text }]}>{cfg.label}</Text>
                    </View>
                    <View style={s.kategoriBadge}>
                      <Text style={s.kategoriText}>{item.kategori}</Text>
                    </View>
                  </View>
                  <Text style={s.laporanJudul} numberOfLines={1}>{item.judul}</Text>
                  <Text style={s.laporanDesc} numberOfLines={2}>{item.deskripsi}</Text>
                  <View style={s.laporanMeta}>
                    <View style={s.metaItem}>
                      <Ionicons name="location-outline" size={12} color={C.primary} />
                      <Text style={s.metaText}>
                        {item.latitude ? `${Number(item.latitude).toFixed(4)}...` : 'Privat'}
                      </Text>
                    </View>
                    <View style={s.metaItem}>
                      <Ionicons name="time-outline" size={12} color={C.textMuted} />
                      <Text style={s.metaText}>
                        {item.created_at
                          ? format(new Date(item.created_at), 'dd MMM yyyy', { locale: idLocale })
                          : ''}
                      </Text>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </View>

      {/* ── CTA SECTION ── */}
      <View style={s.ctaSection}>
        <Text style={s.ctaSectionTitle}>Ayo Bangun Lingkungan Lebih Baik</Text>
        <Text style={s.ctaSectionDesc}>
          Gabung dengan ribuan warga lainnya yang sudah berkontribusi aktif dalam meningkatkan kualitas lingkungan RW mereka.
        </Text>
        <TouchableOpacity onPress={() => router.push('/(auth)/daftar')} style={s.ctaSectionBtn}>
          <Text style={s.ctaSectionBtnText}>Daftar Sekarang — Gratis</Text>
        </TouchableOpacity>
      </View>

      {/* ── FOOTER ── */}
      <View style={s.footer}>
        <View style={s.footerBrand}>
          <View style={s.logoRow}>
            <View style={s.logoBox}>
              <Ionicons name="megaphone" size={16} color={C.primary} />
            </View>
            <Text style={s.logoText}>SuaraWarga</Text>
          </View>
          <Text style={s.footerBrandDesc}>
            Platform digital terpadu untuk pengaduan dan aspirasi warga secara transparan dan real-time.
          </Text>
        </View>

        <View style={s.footerDivider} />

        <View style={s.footerLinks}>
          <View style={s.footerCol}>
            <Text style={s.footerColTitle}>Navigasi</Text>
            {['Beranda', 'Laporan Publik', 'Peta Sebaran', 'Tentang Kami'].map((l) => (
              <Text key={l} style={s.footerLink}>{l}</Text>
            ))}
          </View>
          <View style={s.footerCol}>
            <Text style={s.footerColTitle}>Lainnya</Text>
            {['Syarat & Ketentuan', 'Kontak Kami', 'Kebijakan Privasi'].map((l) => (
              <Text key={l} style={s.footerLink}>{l}</Text>
            ))}
          </View>
        </View>

        <View style={s.footerDivider} />
        <Text style={s.footerCopy}>© 2025 SuaraWarga. Hak cipta dilindungi.</Text>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },

  // ── HERO ──
  hero: {
    backgroundColor: C.heroGrad1,
    paddingHorizontal: 20,
    paddingBottom: 40,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  navbar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoBox: { width: 36, height: 36, borderRadius: 10, backgroundColor: C.primaryAlpha, borderWidth: 1, borderColor: C.primary + '40', alignItems: 'center', justifyContent: 'center' },
  logoText: { color: C.white, fontSize: 16, fontWeight: '700' },
  logoTagline: { color: C.textMuted, fontSize: 10 },
  navRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  navLink: { paddingHorizontal: 10, paddingVertical: 6 },
  navLinkText: { color: C.textSub, fontSize: 13, fontWeight: '500' },
  masukBtn: { backgroundColor: 'transparent', borderWidth: 1, borderColor: C.border, paddingHorizontal: 14, paddingVertical: 7, borderRadius: 8 },
  masukText: { color: C.textMain, fontSize: 13, fontWeight: '600' },
  heroBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(86,223,207,0.1)', borderWidth: 1, borderColor: 'rgba(86,223,207,0.3)', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999, alignSelf: 'flex-start', marginBottom: 20 },
  heroBadgeDot: { width: 7, height: 7, borderRadius: 999, backgroundColor: C.primary },
  heroBadgeText: { color: C.primary, fontSize: 11, fontWeight: '600' },
  heroTitle: { color: C.white, fontSize: 38, fontWeight: '800', lineHeight: 46, marginBottom: 12 },
  heroTitleAccent: { color: C.primary },
  heroSubtitle: { color: C.textMuted, fontSize: 14, lineHeight: 22, marginBottom: 28 },
  ctaRow: { flexDirection: 'row', gap: 10 },
  ctaPrimary: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: C.primary, paddingVertical: 14, borderRadius: 10 },
  ctaPrimaryText: { color: C.bg, fontWeight: '700', fontSize: 14 },
  ctaSecondary: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: 'transparent', borderWidth: 1, borderColor: C.border, paddingVertical: 14, borderRadius: 10 },
  ctaSecondaryText: { color: C.textMain, fontWeight: '600', fontSize: 13 },

  // ── SECTIONS ──
  section: { paddingHorizontal: 20, paddingTop: 40 },
  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  sectionTitle: { color: C.white, fontSize: 20, fontWeight: '700', marginBottom: 6 },
  sectionSub: { color: C.textMuted, fontSize: 13, lineHeight: 19, marginBottom: 20 },
  seeAllBtn: { flexDirection: 'row', alignItems: 'center', gap: 2, marginTop: 4 },
  seeAllText: { color: C.primary, fontSize: 13, fontWeight: '600' },

  // ── FEATURES ──
  featuresGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  featureCard: { width: '47%', backgroundColor: C.bgCard, borderWidth: 1, borderColor: C.border, borderRadius: 16, padding: 16 },
  featureIconWrap: { width: 44, height: 44, borderRadius: 12, backgroundColor: C.primaryAlpha, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  featureTitle: { color: C.white, fontSize: 14, fontWeight: '700', marginBottom: 4 },
  featureDesc: { color: C.textMuted, fontSize: 12, lineHeight: 17 },

  // ── LAPORAN ──
  loadingWrap: { paddingVertical: 32, alignItems: 'center' },
  emptyCard: { backgroundColor: C.bgCard, borderRadius: 16, borderWidth: 1, borderColor: C.border, borderStyle: 'dashed', padding: 32, alignItems: 'center' },
  emptyText: { color: C.textMuted, fontSize: 14 },
  laporanCard: { backgroundColor: C.bgCard, borderRadius: 16, borderWidth: 1, borderColor: C.border, overflow: 'hidden', marginBottom: 16 },
  laporanFoto: { width: '100%', height: 180 },
  laporanFotoPlaceholder: { backgroundColor: C.bgCardAlt, alignItems: 'center', justifyContent: 'center' },
  laporanBody: { padding: 16 },
  laporanTop: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  statusText: { fontSize: 10, fontWeight: '700' },
  kategoriBadge: { backgroundColor: C.primaryAlpha, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  kategoriText: { color: C.primary, fontSize: 10, fontWeight: '700', textTransform: 'uppercase' },
  laporanJudul: { color: C.white, fontSize: 15, fontWeight: '700', marginBottom: 6 },
  laporanDesc: { color: C.textMuted, fontSize: 12, lineHeight: 18, marginBottom: 12, fontStyle: 'italic' },
  laporanMeta: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: C.border, paddingTop: 10 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { color: C.textMuted, fontSize: 11, fontWeight: '600' },

  // ── CTA SECTION ──
  ctaSection: { marginHorizontal: 20, marginTop: 40, backgroundColor: C.primaryDark, borderRadius: 20, padding: 28, alignItems: 'center' },
  ctaSectionTitle: { color: C.white, fontSize: 22, fontWeight: '800', textAlign: 'center', marginBottom: 10 },
  ctaSectionDesc: { color: 'rgba(255,255,255,0.8)', fontSize: 13, textAlign: 'center', lineHeight: 20, marginBottom: 24 },
  ctaSectionBtn: { backgroundColor: C.bg, paddingVertical: 14, paddingHorizontal: 32, borderRadius: 10 },
  ctaSectionBtnText: { color: C.white, fontWeight: '800', fontSize: 14 },

  // ── FOOTER ──
  footer: { marginTop: 40, paddingHorizontal: 20, paddingBottom: 8 },
  footerBrand: { marginBottom: 20 },
  footerBrandDesc: { color: C.textMuted, fontSize: 12, lineHeight: 18, marginTop: 10 },
  footerDivider: { height: 1, backgroundColor: C.border, marginVertical: 20 },
  footerLinks: { flexDirection: 'row', gap: 40 },
  footerCol: { flex: 1 },
  footerColTitle: { color: C.white, fontSize: 13, fontWeight: '700', marginBottom: 12 },
  footerLink: { color: C.textMuted, fontSize: 12, marginBottom: 8 },
  footerCopy: { color: C.textMuted, fontSize: 11, textAlign: 'center' },
});
