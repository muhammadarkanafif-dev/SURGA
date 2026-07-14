import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, Image,
  TextInput, Alert, ActivityIndicator, RefreshControl,
  KeyboardAvoidingView, Platform, StyleSheet
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import MapView, { Marker, UrlTile } from 'react-native-maps';
import { getLaporanByIdApi, tambahKomentarApi, hapusKomentarApi, markHoaxApi } from '../../src/api/laporanApi';
import { useAuth } from '../../src/context/AuthContext';
import { STATUS_CONFIG } from '../../src/constants/theme';
import socket from '../../src/socket/socketClient';
import { getUploadUrl } from '../../src/utils/mediaUrl';

const C = {
  bg: '#0F1117',
  bgCard: '#1A1A2E',
  bgCardAlt: '#16213E',
  primary: '#56DFCF',
  primaryAlpha: 'rgba(86,223,207,0.15)',
  white: '#FFFFFF',
  textMain: '#E2E8F0',
  textMuted: '#94A3B8',
  textSub: '#CBD5E1',
  border: '#2A2A4A',
  danger: '#EF4444',
};


const ROLE_BADGE = {
  admin: { label: 'Petugas', bg: 'rgba(59,130,246,0.15)', text: '#3B82F6' },
  superadmin: { label: 'S.Admin', bg: 'rgba(139,92,246,0.15)', text: '#8B5CF6' },
};

export default function LaporanDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, isAuthenticated } = useAuth();
  const [laporan, setLaporan] = useState(null);
  const [komentar, setKomentar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchDetail = useCallback(async () => {
    try {
      const res = await getLaporanByIdApi(id);
      const data = res.data?.data;
      setLaporan(data);
      setKomentar(data?.komentar || []);
    } catch (e) {
      Alert.alert('Error', 'Gagal memuat detail laporan');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDetail();

    // Socket realtime
    if (!socket.connected) socket.connect();
    socket.emit('join_report', id);

    const handleReceiveComment = (comment) => {
      setKomentar((prev) => (prev.some((c) => c.id === comment.id) ? prev : [...prev, comment]));
    };

    const handleStatusUpdated = (data) => {
      if (String(data.reportId) === String(id)) {
        if (data.laporan) {
          setLaporan(data.laporan);
          setKomentar(data.laporan.komentar || []);
        } else {
          setLaporan((prev) => (prev ? { ...prev, status: data.status } : prev));
        }
      }
    };

    socket.on('receive_comment', handleReceiveComment);
    socket.on('status_updated', handleStatusUpdated);

    return () => {
      socket.emit('leave_report', id);
      socket.off('receive_comment', handleReceiveComment);
      socket.off('status_updated', handleStatusUpdated);
    };
  }, [id]);

  const handleKomentar = async () => {
    if (!comment.trim()) return;
    if (!isAuthenticated) {
      Alert.alert('Perlu Login', 'Anda harus login untuk berkomentar', [
        { text: 'Batal', style: 'cancel' },
        { text: 'Login', onPress: () => router.push('/(auth)/login') },
      ]);
      return;
    }
    setSubmitting(true);
    try {
      await tambahKomentarApi(id, comment.trim());
      setComment('');
      // Socket akan handle update realtime
    } catch (e) {
      Alert.alert('Gagal', 'Gagal mengirim komentar');
    } finally { setSubmitting(false); }
  };

  const handleMarkHoax = () => {
    if (laporan?.user_id === user?.id) {
      Alert.alert('Gagal', 'Anda tidak dapat melaporkan hoax pada laporan sendiri');
      return;
    }

    Alert.alert(
      'Laporkan Hoax',
      'Yakin ingin menandai laporan ini sebagai hoax? Hal ini akan ditinjau oleh sistem dan admin.',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Laporkan',
          style: 'destructive',
          onPress: async () => {
            try {
              const res = await markHoaxApi(id, 'Dilaporkan via Mobile');
              Alert.alert('Berhasil', res.data.message);
              setLaporan(prev => ({ ...prev, hoax_count: (prev.hoax_count || 0) + 1 }));
            } catch (e) {
              Alert.alert('Gagal', e.response?.data?.message || 'Gagal melaporkan hoax');
            }
          }
        },
      ]
    );
  };

  const handleHapusKomentar = (commentId) => {
    Alert.alert('Hapus Komentar', 'Yakin ingin menghapus?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus', style: 'destructive', onPress: async () => {
          try {
            await hapusKomentarApi(commentId);
            setKomentar(prev => prev.filter(k => k.id !== commentId));
          } catch (e) { Alert.alert('Gagal', 'Gagal menghapus komentar'); }
        }
      },
    ]);
  };

  const pelaporNama = laporan?.pelapor_nama || laporan?.user_name || 'Warga';
  const cfg = laporan ? (STATUS_CONFIG[laporan.status] || STATUS_CONFIG.menunggu) : null;

  if (loading) {
    return <View style={s.centered}><ActivityIndicator size="large" color={C.primary} /></View>;
  }

  if (!laporan) {
    return <View style={s.centered}><Text style={{ color: C.textMuted }}>Laporan tidak ditemukan</Text></View>;
  }

  return (
    <KeyboardAvoidingView style={s.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {/* Header */}
      <View style={[s.header, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity onPress={() => router.back()} style={{ padding: 4, marginRight: 10 }}>
          <Ionicons name="arrow-back" size={22} color={C.textMain} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={s.headerTitle}>Laporan #{laporan.id}</Text>
          <Text style={s.headerSub}>Detail & Diskusi Pengaduan</Text>
        </View>
        {user?.role === 'warga' && user?.id !== laporan.user_id && (
          <TouchableOpacity onPress={handleMarkHoax} style={s.hoaxActionBtn}>
            <Ionicons name="warning-outline" size={22} color="#F59E0B" />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchDetail(); }} colors={[C.primary]} tintColor={C.primary} />}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Foto */}
        {laporan.foto ? (
          <Image source={{ uri: getUploadUrl(laporan.foto) }} style={s.foto} resizeMode="cover" />
        ) : (
          <View style={[s.foto, s.fotoEmpty]}>
            <Ionicons name="megaphone-outline" size={56} color={C.textMuted} />
          </View>
        )}

        <View style={s.body}>
          {/* Status & Kategori */}
          <View style={s.topRow}>
            <View style={[s.statusBadge, { backgroundColor: cfg.bg }]}>
              <Text style={[s.statusText, { color: cfg.text }]}>{cfg.label}</Text>
            </View>
            <View style={s.kategoriBadge}>
              <Text style={s.kategoriText}>{laporan.kategori}</Text>
            </View>
          </View>

          {/* Judul */}
          <Text style={s.judul}>{laporan.judul}</Text>

          {/* Meta */}
          <View style={s.metaGrid}>
            <View style={s.metaBox}>
              <Text style={s.metaBoxLabel}>Pelapor</Text>
              <View style={s.metaBoxVal}>
                <View style={s.avatarSmall}>
                  <Text style={s.avatarSmallText}>{pelaporNama[0]?.toUpperCase() || '?'}</Text>
                </View>
                <Text style={s.metaBoxText}>{pelaporNama}</Text>
              </View>
            </View>
            <View style={s.metaBox}>
              <Text style={s.metaBoxLabel}>Waktu Kejadian</Text>
              <View style={s.metaBoxVal}>
                <Ionicons name="time-outline" size={16} color={C.primary} />
                <Text style={s.metaBoxText}>
                  {laporan.created_at ? format(new Date(laporan.created_at), 'dd MMM yyyy', { locale: idLocale }) : '-'}
                </Text>
              </View>
            </View>
          </View>

          {/* Deskripsi */}
          <View style={s.deskripsiBox}>
            <Text style={s.deskripsiText}>{laporan.deskripsi}</Text>
          </View>

          {/* Lokasi */}
          {laporan.latitude && laporan.longitude && (
            <>
              <View style={s.lokasiBox}>
                <Ionicons name="location" size={16} color={C.danger} />
                <Text style={s.lokasiText}>
                  Lat: {Number(laporan.latitude).toFixed(6)}, Lng: {Number(laporan.longitude).toFixed(6)}
                </Text>
              </View>
              {/* Map */}
              <View style={s.mapWrap}>
                <MapView
                  style={s.map}
                  initialRegion={{
                    latitude: Number(laporan.latitude),
                    longitude: Number(laporan.longitude),
                    latitudeDelta: 0.005,
                    longitudeDelta: 0.005,
                  }}
                  scrollEnabled={true}
                  zoomEnabled={true}
                  pitchEnabled={true}
                  rotateEnabled={true}
                >
                  <UrlTile
                    urlTemplate="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                    maximumZ={19}
                  />
                  <Marker
                    coordinate={{
                      latitude: Number(laporan.latitude),
                      longitude: Number(laporan.longitude),
                    }}
                    title={laporan.judul}
                    description={laporan.kategori}
                    pinColor={C.primary}
                  />
                </MapView>
                {/* Overlay koordinat */}
                <View style={s.mapCoordBadge}>
                  <Ionicons name="location" size={12} color={C.primary} />
                  <Text style={s.mapCoordText}>
                    {Number(laporan.latitude).toFixed(4)}, {Number(laporan.longitude).toFixed(4)}
                  </Text>
                </View>
              </View>
            </>
          )}

          {/* Hoax Display */}
          {laporan.hoax_count > 0 && (
            <View style={[s.hoaxBoxWrap, (user?.role === 'admin' || user?.role === 'superadmin') && s.hoaxBoxAdmin]}>
              <View style={s.hoaxHeader}>
                <Ionicons name="warning" size={20} color={C.danger} />
                <View style={{ flex: 1 }}>
                  <Text style={s.hoaxTitle}>Indikasi Hoax Terdeteksi</Text>
                  <Text style={s.hoaxSub}>Dilaporkan oleh {laporan.hoax_count} warga</Text>
                </View>
              </View>

              {(user?.role === 'admin' || user?.role === 'superadmin') && laporan.hoax_reports && laporan.hoax_reports.length > 0 && (
                <View style={s.hoaxList}>
                  {laporan.hoax_reports.map((hr, idx) => (
                    <View key={idx} style={s.hoaxItem}>
                      <View style={s.hoaxItemHead}>
                        <Text style={s.hoaxItemName}>{hr.user_nama}</Text>
                        <Text style={s.hoaxItemDate}>{format(new Date(hr.created_at), 'dd/MM/yy')}</Text>
                      </View>
                      <Text style={s.hoaxItemReason}>"{hr.alasan || 'Tanpa alasan spesifik'}"</Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}

          {/* ── DISKUSI / KOMENTAR ── */}
          <View style={s.diskusiSection}>
            <View style={s.diskusiHeader}>
              <Ionicons name="chatbubbles-outline" size={20} color={C.primary} />
              <Text style={s.diskusiTitle}>Diskusi Publik</Text>
            </View>
            <Text style={s.diskusiSub}>Pantau respon petugas secara langsung</Text>

            {komentar.length === 0 ? (
              <View style={s.emptyDiskusi}>
                <Ionicons name="chatbubble-outline" size={36} color={C.textMuted + '40'} />
                <Text style={s.emptyDiskusiTitle}>Belum Ada Diskusi</Text>
                <Text style={s.emptyDiskusiSub}>Jadilah yang pertama memberikan tanggapan.</Text>
              </View>
            ) : (
              komentar.map((k, i) => {
                const namaKomentator = k.user_nama || k.user_name || 'Pengguna';
                const roleBadge = ROLE_BADGE[k.user_role];
                const isAdmin = k.user_role === 'admin' || k.user_role === 'superadmin';
                return (
                  <View key={k.id || i} style={s.komentarItem}>
                    {/* Avatar */}
                    <View style={[s.komentarAvatar, isAdmin && { borderColor: roleBadge?.text, borderWidth: 1.5 }]}>
                      <Text style={[s.komentarAvatarText, isAdmin && { color: roleBadge?.text }]}>
                        {namaKomentator[0]?.toUpperCase() || '?'}
                      </Text>
                    </View>
                    <View style={s.komentarRight}>
                      {/* Name + Role Badge + Time + Delete */}
                      <View style={s.komentarHeader}>
                        <View style={s.komentarNameRow}>
                          <Text style={s.komentarName}>{namaKomentator}</Text>
                          {roleBadge && (
                            <View style={[s.roleBadge, { backgroundColor: roleBadge.bg }]}>
                              <Text style={[s.roleBadgeText, { color: roleBadge.text }]}>{roleBadge.label}</Text>
                            </View>
                          )}
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                          <Text style={s.komentarTime}>
                            {k.created_at ? format(new Date(k.created_at), 'HH:mm', { locale: idLocale }) : ''}
                          </Text>
                          {user && (user.id === k.user_id || user.role === 'admin' || user.role === 'superadmin') && (
                            <TouchableOpacity onPress={() => handleHapusKomentar(k.id)}>
                              <Ionicons name="trash-outline" size={13} color={C.danger} />
                            </TouchableOpacity>
                          )}
                        </View>
                      </View>
                      {/* Bubble */}
                      <View style={[s.komentarBubble, isAdmin && { borderLeftWidth: 3, borderLeftColor: roleBadge?.text }]}>
                        <Text style={[s.komentarText, isAdmin && { fontWeight: '500', color: C.textMain }]}>
                          {k.text}
                        </Text>
                      </View>
                    </View>
                  </View>
                );
              })
            )}
          </View>
        </View>
      </ScrollView>

      {/* Komentar Input */}
      {isAuthenticated ? (
        <View style={[s.commentBar, { paddingBottom: insets.bottom + 8 }]}>
          <View style={s.commentInput}>
            <TextInput
              placeholder="Tulis tanggapan Anda..."
              placeholderTextColor={C.textMuted}
              value={comment}
              onChangeText={setComment}
              multiline
              style={s.commentText}
            />
          </View>
          <TouchableOpacity
            onPress={handleKomentar}
            disabled={submitting || !comment.trim()}
            style={[s.sendBtn, { opacity: (submitting || !comment.trim()) ? 0.4 : 1 }]}
          >
            {submitting ? <ActivityIndicator size="small" color={C.bg} /> : <Ionicons name="send" size={18} color={C.bg} />}
          </TouchableOpacity>
        </View>
      ) : (
        <View style={[s.loginBar, { paddingBottom: insets.bottom + 8 }]}>
          <Text style={s.loginBarText}>Ingin ikut memberikan tanggapan?</Text>
          <View style={s.loginBarBtns}>
            <TouchableOpacity onPress={() => router.push('/(auth)/login')} style={s.loginBarBtnPrimary}>
              <Text style={s.loginBarBtnPrimaryText}>Masuk</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.push('/(auth)/daftar')} style={s.loginBarBtnOutline}>
              <Text style={s.loginBarBtnOutlineText}>Daftar</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.bg },
  header: { backgroundColor: C.bgCard, paddingHorizontal: 16, paddingBottom: 14, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: C.border },
  headerTitle: { color: C.white, fontSize: 17, fontWeight: '800' },
  headerSub: { color: C.textMuted, fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  hoaxActionBtn: { padding: 8, borderRadius: 12, backgroundColor: 'rgba(245,158,11,0.1)' },
  foto: { width: '100%', height: 240 },
  fotoEmpty: { backgroundColor: C.bgCard, alignItems: 'center', justifyContent: 'center' },
  body: { padding: 20 },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  statusText: { fontSize: 11, fontWeight: '700' },
  kategoriBadge: { backgroundColor: C.primaryAlpha, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  kategoriText: { color: C.primary, fontSize: 11, fontWeight: '700', textTransform: 'uppercase' },
  judul: { fontSize: 22, fontWeight: '800', color: C.white, lineHeight: 30, marginBottom: 16 },
  metaGrid: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  metaBox: { flex: 1, backgroundColor: C.bgCard, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: C.border },
  metaBoxLabel: { color: C.textMuted, fontSize: 9, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 },
  metaBoxVal: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  metaBoxText: { color: C.textMain, fontSize: 13, fontWeight: '700' },
  avatarSmall: { width: 28, height: 28, borderRadius: 14, backgroundColor: C.primaryAlpha, borderWidth: 1, borderColor: C.primary + '40', alignItems: 'center', justifyContent: 'center' },
  avatarSmallText: { color: C.primary, fontWeight: '700', fontSize: 12 },
  deskripsiBox: { backgroundColor: C.bgCard, borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: C.border },
  deskripsiText: { color: C.textSub, fontSize: 14, lineHeight: 22, fontStyle: 'italic' },
  lokasiBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.bgCard, borderRadius: 12, padding: 14, marginBottom: 12, gap: 8, borderWidth: 1, borderColor: C.border },
  lokasiText: { color: C.textMuted, fontSize: 12, fontWeight: '600' },
  // Map
  mapWrap: { borderRadius: 20, overflow: 'hidden', marginBottom: 12, height: 200, borderWidth: 1, borderColor: C.border, position: 'relative' },
  map: { width: '100%', height: '100%' },
  mapCoordBadge: { position: 'absolute', bottom: 10, left: '50%', transform: [{ translateX: -80 }], backgroundColor: 'rgba(26,26,46,0.9)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, flexDirection: 'row', alignItems: 'center', gap: 4, borderWidth: 1, borderColor: C.primary + '40' },
  mapCoordText: { color: C.primary, fontSize: 11, fontWeight: '700' },
  hoaxBoxWrap: { backgroundColor: 'rgba(239,68,68,0.08)', borderRadius: 16, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: 'rgba(239,68,68,0.15)' },
  hoaxBoxAdmin: { backgroundColor: 'rgba(239,68,68,0.12)', borderColor: 'rgba(239,68,68,0.25)' },
  hoaxHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  hoaxTitle: { color: C.danger, fontSize: 13, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5 },
  hoaxSub: { color: C.danger, fontSize: 10, fontWeight: '700', opacity: 0.7, textTransform: 'uppercase' },
  hoaxList: { marginTop: 12, borderTopWidth: 1, borderTopColor: 'rgba(239,68,68,0.1)', paddingTop: 10, gap: 8 },
  hoaxItem: { backgroundColor: 'rgba(255,255,255,0.05)', padding: 10, borderRadius: 10 },
  hoaxItemHead: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  hoaxItemName: { color: C.textMain, fontSize: 10, fontWeight: '800', textTransform: 'uppercase' },
  hoaxItemDate: { color: C.textMuted, fontSize: 9, fontWeight: '600' },
  hoaxItemReason: { color: C.textSub, fontSize: 11, fontWeight: '600', fontStyle: 'italic' },
  // Diskusi
  diskusiSection: { borderTopWidth: 1, borderTopColor: C.border, paddingTop: 20, marginTop: 8 },
  diskusiHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 2 },
  diskusiTitle: { color: C.white, fontSize: 17, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5 },
  diskusiSub: { color: C.textMuted, fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 20 },
  emptyDiskusi: { alignItems: 'center', paddingVertical: 32, gap: 8 },
  emptyDiskusiTitle: { color: C.textMain, fontSize: 15, fontWeight: '800', textTransform: 'uppercase' },
  emptyDiskusiSub: { color: C.textMuted, fontSize: 12 },
  // Komentar
  komentarItem: { flexDirection: 'row', marginBottom: 20, gap: 10 },
  komentarAvatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.primaryAlpha, borderWidth: 1, borderColor: C.primary + '40', alignItems: 'center', justifyContent: 'center' },
  komentarAvatarText: { color: C.primary, fontWeight: '700', fontSize: 13 },
  komentarRight: { flex: 1 },
  komentarHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  komentarNameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  komentarName: { fontWeight: '800', color: C.textMain, fontSize: 12, textTransform: 'uppercase', letterSpacing: 0.3 },
  roleBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  roleBadgeText: { fontSize: 8, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5 },
  komentarTime: { color: C.textMuted, fontSize: 10, fontWeight: '700', textTransform: 'uppercase' },
  komentarBubble: { backgroundColor: C.bgCard, borderRadius: 20, borderTopLeftRadius: 4, padding: 14, borderWidth: 1, borderColor: C.border },
  komentarText: { color: C.textSub, fontSize: 13, lineHeight: 19 },
  // Input bar
  commentBar: { borderTopWidth: 1, borderTopColor: C.border, backgroundColor: C.bgCard, paddingHorizontal: 16, paddingTop: 12, flexDirection: 'row', alignItems: 'flex-end', gap: 10 },
  commentInput: { flex: 1, borderWidth: 1, borderColor: C.border, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 10, minHeight: 44, maxHeight: 96, backgroundColor: C.bgCardAlt },
  commentText: { color: C.textMain, fontSize: 13 },
  sendBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' },
  loginBar: { borderTopWidth: 1, borderTopColor: C.border, backgroundColor: C.bgCard, paddingHorizontal: 20, paddingTop: 16, alignItems: 'center', gap: 12 },
  loginBarText: { color: C.textMain, fontSize: 13, fontWeight: '600' },
  loginBarBtns: { flexDirection: 'row', gap: 10 },
  loginBarBtnPrimary: { flex: 1, backgroundColor: C.primary, paddingVertical: 10, borderRadius: 12, alignItems: 'center' },
  loginBarBtnPrimaryText: { color: C.bg, fontWeight: '700', fontSize: 13 },
  loginBarBtnOutline: { flex: 1, borderWidth: 1, borderColor: C.primary + '50', paddingVertical: 10, borderRadius: 12, alignItems: 'center' },
  loginBarBtnOutlineText: { color: C.primary, fontWeight: '700', fontSize: 13 },
});
