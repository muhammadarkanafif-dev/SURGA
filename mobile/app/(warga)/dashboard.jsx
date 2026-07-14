import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, Image,
  RefreshControl, ActivityIndicator, StyleSheet
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../src/context/AuthContext';
import { getLaporanSayaApi, getSemuaLaporanApi } from '../../src/api/laporanApi';
import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import socket from '../../src/socket/socketClient';
import { getUploadUrl } from '../../src/utils/mediaUrl';
import MapView, { Marker, UrlTile } from 'react-native-maps';
import { STATUS_CONFIG } from '../../src/constants/theme';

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
};


export default function WargaDashboard() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user } = useAuth();
  const [laporanSaya, setLaporanSaya] = useState([]);
  const [laporanPublik, setLaporanPublik] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [saya, publik] = await Promise.all([
        getLaporanSayaApi(),
        getSemuaLaporanApi(),
      ]);
      setLaporanSaya(saya.data?.data || []);
      setLaporanPublik((publik.data?.data || []).slice(0, 4));
    } catch (e) { }
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => {
    fetchData();

    // Realtime: status laporan saya berubah otomatis
    if (!socket.connected) socket.connect();

    const handleStatusUpdated = (data) => {
      setLaporanSaya(prev => prev.map(l =>
        l.id === data.reportId ? { ...l, status: data.status } : l
      ));
    };

    const handleNewReport = (newReport) => {
      setLaporanPublik(prev => [newReport, ...prev].slice(0, 4));
    };

    socket.on('status_updated', handleStatusUpdated);
    socket.on('new_report', handleNewReport);

    return () => {
      socket.off('status_updated', handleStatusUpdated);
      socket.off('new_report', handleNewReport);
    };
  }, [fetchData]);

  const stats = [
    { label: 'Total Laporan Saya', value: laporanSaya.length, badge: 'Total', color: C.textMain, bg: C.bgCard },
    { label: 'Sedang Diproses', value: laporanSaya.filter(l => l.status === 'diproses').length, badge: 'Proses', color: '#3B82F6', bg: 'rgba(59,130,246,0.08)' },
    { label: 'Selesai', value: laporanSaya.filter(l => l.status === 'selesai').length, badge: 'Selesai', color: '#10B981', bg: 'rgba(16,185,129,0.08)' },
    { label: 'Ditolak/Hoax', value: laporanSaya.filter(l => l.status === 'ditolak' || l.status === 'hoax').length, badge: 'Ditolak', color: '#EF4444', bg: 'rgba(239,68,68,0.08)' },
  ];

  const myRecent = laporanSaya.slice(0, 5);

  // Calculate map region from public reports
  const getMapRegion = () => {
    const reportsWithLocation = laporanPublik.filter(r => r.latitude && r.longitude);
    if (reportsWithLocation.length === 0) {
      return {
        latitude: -6.2088,
        longitude: 106.8456,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      };
    }
    const lats = reportsWithLocation.map(r => Number(r.latitude));
    const lngs = reportsWithLocation.map(r => Number(r.longitude));
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);
    return {
      latitude: (minLat + maxLat) / 2,
      longitude: (minLng + maxLng) / 2,
      latitudeDelta: Math.max(maxLat - minLat, 0.01) * 1.5,
      longitudeDelta: Math.max(maxLng - minLng, 0.01) * 1.5,
    };
  };

  if (loading) {
    return <View style={s.centered}><ActivityIndicator size="large" color={C.primary} /></View>;
  }

  return (
    <View style={s.container}>
      {/* Topbar */}
      <View style={[s.topbar, { paddingTop: insets.top + 8 }]}>
        <View style={s.topbarLeft}>
          <View style={s.logoBox}>
            <Ionicons name="megaphone" size={16} color={C.primary} />
          </View>
          <Text style={s.logoText}>SURGA</Text>
        </View>
        <View style={s.topbarRight}>
          <TouchableOpacity onPress={() => router.push('/(warga)/notifikasi')} style={s.iconBtn}>
            <Ionicons name="notifications-outline" size={20} color={C.textMuted} />
          </TouchableOpacity>
          <View style={s.avatarCircle}>
            <Text style={s.avatarText}>{user?.name?.[0]?.toUpperCase() || 'W'}</Text>
          </View>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData(); }} colors={[C.primary]} tintColor={C.primary} />}
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        {/* Greeting Banner */}
        <View style={s.greetBanner}>
          <View style={s.greetLeft}>
            <Text style={s.greetTitle}>
              Halo, {user?.name?.split(' ')[0]} 👋
            </Text>
            <Text style={s.greetSub}>
              {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })}
            </Text>
          </View>
          <TouchableOpacity onPress={() => router.push('/(warga)/buat-laporan')} style={s.newReportBtn}>
            <View style={s.newReportIcon}>
              <Ionicons name="add" size={16} color={C.primaryDark} />
            </View>
            <Text style={s.newReportText}>Laporan Baru</Text>
          </TouchableOpacity>
        </View>

        {/* Stats Grid */}
        <View style={s.statsGrid}>
          {stats.map((stat, i) => (
            <View key={i} style={[s.statCard, { backgroundColor: stat.bg }]}>
              <View style={s.statTop}>
                <View style={s.statIconWrap}>
                  <Ionicons name="time-outline" size={14} color={C.textMuted} />
                </View>
                <View style={[s.statBadge, { backgroundColor: stat.bg }]}>
                  <Text style={[s.statBadgeText, { color: stat.color }]}>{stat.badge}</Text>
                </View>
              </View>
              <Text style={s.statLabel}>{stat.label}</Text>
              <Text style={[s.statValue, { color: stat.color }]}>{stat.value}</Text>
            </View>
          ))}
        </View>

        {/* Mini Map */}
        <View style={s.mapSection}>
          <View style={s.cardHeader}>
            <Text style={s.cardTitle}>Peta Sebaran Laporan</Text>
            <TouchableOpacity onPress={() => router.push('/laporan')}>
              <Text style={s.seeAll}>Lihat Peta Lengkap</Text>
            </TouchableOpacity>
          </View>
          <View style={s.mapWrap}>
            <MapView
              style={s.map}
              initialRegion={getMapRegion()}
              region={getMapRegion()}
              scrollEnabled={false}
              zoomEnabled={false}
              pitchEnabled={false}
              rotateEnabled={false}
            >
              <UrlTile
                urlTemplate="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                maximumZ={19}
              />
              {laporanPublik.filter(r => r.latitude && r.longitude).map((r) => (
                <Marker
                  key={r.id}
                  coordinate={{
                    latitude: Number(r.latitude),
                    longitude: Number(r.longitude),
                  }}
                  pinColor={r.status === 'selesai' ? '#10B981' : r.status === 'diproses' ? '#3B82F6' : '#F59E0B'}
                />
              ))}
            </MapView>
            <View style={s.mapBadge}>
              <Ionicons name="map" size={12} color={C.primary} />
              <Text style={s.mapBadgeText}>{laporanPublik.filter(r => r.latitude && r.longitude).length} laporan</Text>
            </View>
          </View>
        </View>

        {/* Main Content */}
        <View style={s.mainGrid}>
          {/* Laporan Saya Timeline */}
          <View style={s.card}>
            <View style={s.cardHeader}>
              <Text style={s.cardTitle}>Laporan Saya Terbaru</Text>
              <TouchableOpacity onPress={() => router.push('/(warga)/laporan-saya')}>
                <Text style={s.seeAll}>Semua</Text>
              </TouchableOpacity>
            </View>
            {myRecent.length === 0 ? (
              <Text style={s.emptyText}>Belum ada laporan aktif.</Text>
            ) : (
              <View style={s.timeline}>
                <View style={s.timelineLine} />
                {myRecent.map((r, i) => {
                  const cfg = STATUS_CONFIG[r.status] || STATUS_CONFIG.menunggu;
                  return (
                    <View key={r.id} style={s.timelineItem}>
                      <View style={[s.timelineDot, { backgroundColor: cfg.dot }]} />
                      <View style={s.timelineContent}>
                        <Text style={s.timelineDate}>
                          {r.created_at ? format(new Date(r.created_at), 'dd MMM yyyy', { locale: idLocale }) : ''}
                        </Text>
                        <Text style={s.timelineJudul} numberOfLines={1}>{r.judul}</Text>
                        <View style={s.timelineBottom}>
                          <View style={[s.timelineBadge, { backgroundColor: C.bgCardAlt }]}>
                            <Text style={s.timelineBadgeText}>{r.kategori}</Text>
                          </View>
                          <TouchableOpacity onPress={() => router.push(`/laporan/${r.id}`)}>
                            <Text style={s.timelineLink}>Lihat Detail</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </View>

          {/* Laporan Publik */}
          <View style={{ marginTop: 16 }}>
            <View style={s.cardHeader}>
              <Text style={s.cardTitle}>Laporan Publik Terkini</Text>
              <TouchableOpacity onPress={() => router.push('/laporan')}>
                <Text style={s.seeAll}>Lihat Semua</Text>
              </TouchableOpacity>
            </View>
            {laporanPublik.map((r) => {
              const cfg = STATUS_CONFIG[r.status] || STATUS_CONFIG.menunggu;
              return (
                <TouchableOpacity
                  key={r.id}
                  onPress={() => router.push(`/laporan/${r.id}`)}
                  style={s.pubCard}
                  activeOpacity={0.85}
                >
                  {r.foto ? (
                    <Image source={{ uri: getUploadUrl(r.foto) }} style={s.pubFoto} resizeMode="cover" />
                  ) : (
                    <View style={[s.pubFoto, s.pubFotoEmpty]}>
                      <Ionicons name="image-outline" size={24} color={C.textMuted} />
                    </View>
                  )}
                  <View style={s.pubBody}>
                    <View style={s.pubTop}>
                      <View style={[s.statusBadge, { backgroundColor: cfg.bg }]}>
                        <Text style={[s.statusText, { color: cfg.text }]}>{cfg.label}</Text>
                      </View>
                      <View style={s.kategoriBadge}>
                        <Text style={s.kategoriText}>{r.kategori}</Text>
                      </View>
                    </View>
                    <Text style={s.pubJudul} numberOfLines={1}>{r.judul}</Text>
                    <Text style={s.pubDesc} numberOfLines={2}>{r.deskripsi}</Text>
                    <View style={s.pubMeta}>
                      <View style={s.metaItem}>
                        <Ionicons name="location-outline" size={11} color={C.primary} />
                        <Text style={s.metaText}>
                          {r.latitude ? `${Number(r.latitude).toFixed(4)}...` : 'Privat'}
                        </Text>
                      </View>
                      <Text style={s.metaText}>
                        {r.created_at ? new Date(r.created_at).toLocaleDateString('id-ID') : ''}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
            <TouchableOpacity onPress={() => router.push('/laporan')} style={s.viewAllBtn}>
              <Text style={s.viewAllText}>Lihat Semua Laporan</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.bg },
  // Topbar
  topbar: { backgroundColor: C.bgCard, paddingHorizontal: 16, paddingBottom: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: C.border },
  topbarLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logoBox: { width: 32, height: 32, borderRadius: 8, backgroundColor: C.primaryAlpha, alignItems: 'center', justifyContent: 'center' },
  logoText: { color: C.white, fontSize: 16, fontWeight: '700' },
  topbarRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  iconBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.bgCardAlt, alignItems: 'center', justifyContent: 'center' },
  avatarCircle: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: C.bg, fontWeight: '700', fontSize: 14 },
  // Greeting Banner
  greetBanner: { margin: 16, backgroundColor: 'transparent', borderRadius: 20, padding: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderWidth: 1, borderColor: C.primary + '40', overflow: 'hidden', backgroundColor: 'rgba(45,184,168,0.15)' },
  greetLeft: { flex: 1 },
  greetTitle: { color: C.white, fontSize: 20, fontWeight: '800' },
  greetSub: { color: 'rgba(255,255,255,0.7)', fontSize: 12, marginTop: 2 },
  newReportBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: C.white, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 14, marginLeft: 12 },
  newReportIcon: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: C.primaryDark, alignItems: 'center', justifyContent: 'center' },
  newReportText: { color: C.bg, fontWeight: '800', fontSize: 13 },
  // Stats
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 12, gap: 0 },
  statCard: { width: '48%', margin: '1%', borderRadius: 20, borderWidth: 1, borderColor: C.border, padding: 16, gap: 4 },
  statTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  statIconWrap: { width: 30, height: 30, borderRadius: 10, backgroundColor: C.bgCardAlt, alignItems: 'center', justifyContent: 'center' },
  statBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  statBadgeText: { fontSize: 9, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5 },
  statLabel: { fontSize: 10, fontWeight: '700', color: C.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 },
  statValue: { fontSize: 36, fontWeight: '900' },
  // Map Section
  mapSection: { paddingHorizontal: 16, marginTop: 16 },
  mapWrap: { height: 160, borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: C.border, position: 'relative' },
  map: { width: '100%', height: '100%' },
  mapBadge: { position: 'absolute', bottom: 10, right: 10, backgroundColor: 'rgba(26,26,46,0.9)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, flexDirection: 'row', alignItems: 'center', gap: 4, borderWidth: 1, borderColor: C.primary + '40' },
  mapBadgeText: { color: C.primary, fontSize: 10, fontWeight: '700' },
  // Main
  mainGrid: { paddingHorizontal: 16, marginTop: 8 },
  card: { backgroundColor: C.bgCard, borderRadius: 24, borderWidth: 1, borderColor: C.border, padding: 20 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  cardTitle: { color: C.white, fontSize: 15, fontWeight: '800' },
  seeAll: { color: C.primary, fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  emptyText: { color: C.textMuted, fontSize: 13, fontStyle: 'italic', paddingVertical: 12 },
  // Timeline
  timeline: { paddingLeft: 16, position: 'relative' },
  timelineLine: { position: 'absolute', left: 23, top: 8, bottom: 8, width: 1, backgroundColor: C.border },
  timelineItem: { flexDirection: 'row', marginBottom: 20 },
  timelineDot: { width: 12, height: 12, borderRadius: 6, marginTop: 4, marginRight: 12, borderWidth: 2, borderColor: C.bgCard, zIndex: 1 },
  timelineContent: { flex: 1 },
  timelineDate: { fontSize: 9, fontWeight: '700', color: C.textMuted, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 2 },
  timelineJudul: { fontSize: 13, fontWeight: '700', color: C.textMain, marginBottom: 4 },
  timelineBottom: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  timelineBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  timelineBadgeText: { fontSize: 9, fontWeight: '800', color: C.textMuted, textTransform: 'uppercase' },
  timelineLink: { fontSize: 9, fontWeight: '800', color: C.primary, textTransform: 'uppercase', letterSpacing: 0.5 },
  // Publik cards
  pubCard: { backgroundColor: C.bgCard, borderRadius: 20, borderWidth: 1, borderColor: C.border, overflow: 'hidden', marginBottom: 12 },
  pubFoto: { width: '100%', height: 160 },
  pubFotoEmpty: { backgroundColor: C.bgCardAlt, alignItems: 'center', justifyContent: 'center' },
  pubBody: { padding: 14 },
  pubTop: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  statusText: { fontSize: 10, fontWeight: '700' },
  kategoriBadge: { backgroundColor: C.primaryAlpha, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  kategoriText: { color: C.primary, fontSize: 10, fontWeight: '700', textTransform: 'uppercase' },
  pubJudul: { color: C.white, fontSize: 14, fontWeight: '700', marginBottom: 4 },
  pubDesc: { color: C.textMuted, fontSize: 12, lineHeight: 17, fontStyle: 'italic', marginBottom: 10 },
  pubMeta: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: C.border, paddingTop: 10 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { color: C.textMuted, fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.3 },
  viewAllBtn: { backgroundColor: C.bgCard, borderWidth: 1, borderColor: C.border, borderRadius: 12, paddingVertical: 12, alignItems: 'center', marginTop: 4 },
  viewAllText: { color: C.textMuted, fontSize: 11, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5 },
});
