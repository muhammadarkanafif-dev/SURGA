import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, Alert, RefreshControl, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import { getLaporanSayaApi, deleteLaporanApi } from '../../src/api/laporanApi';
import EmptyState from '../../src/components/EmptyState';
import socket from '../../src/socket/socketClient';

const C = {
  bg: '#0F1117', bgCard: '#1A1A2E', bgCardAlt: '#16213E',
  primary: '#56DFCF', primaryAlpha: 'rgba(86,223,207,0.15)',
  white: '#FFFFFF', textMain: '#E2E8F0', textMuted: '#94A3B8', border: '#2A2A4A',
};

const STATUS_CONFIG = {
  selesai:  { label: '✅ Selesai',  bg: 'rgba(16,185,129,0.15)', text: '#10B981', dot: '#10B981' },
  diproses: { label: '🔄 Diproses', bg: 'rgba(59,130,246,0.15)',  text: '#3B82F6', dot: '#3B82F6' },
  menunggu: { label: '⏳ Menunggu', bg: 'rgba(245,158,11,0.15)',  text: '#F59E0B', dot: '#F59E0B' },
  ditolak:  { label: '❌ Ditolak',  bg: 'rgba(239,68,68,0.15)',   text: '#EF4444', dot: '#EF4444' },
  hoax:     { label: '⚠️ Hoax',    bg: 'rgba(139,92,246,0.15)',  text: '#8B5CF6', dot: '#8B5CF6' },
};

const STATUS_LABELS = { '': 'Semua', menunggu: 'Menunggu', diproses: 'Diproses', selesai: 'Selesai', ditolak: 'Ditolak', hoax: 'Hoax' };

export default function LaporanSayaScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [laporan, setLaporan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filterStatus, setFilterStatus] = useState('');

  const fetchLaporan = useCallback(async () => {
    try { const res = await getLaporanSayaApi(); setLaporan(res.data?.data || []); }
    catch (e) {}
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => {
    fetchLaporan();

    // Realtime: update status laporan saya saat admin ubah status
    if (!socket.connected) socket.connect();

    const handleStatusUpdated = (data) => {
      setLaporan(prev => prev.map(l =>
        l.id === data.reportId ? { ...l, status: data.status } : l
      ));
    };

    const handleNewComment = (data) => {
      setLaporan(prev => prev.map(l =>
        l.id == data.reportId ? { ...l, komentar_count: (l.komentar_count || 0) + 1 } : l
      ));
    };

    socket.on('status_updated', handleStatusUpdated);
    socket.on('new_comment', handleNewComment);

    return () => {
      socket.off('status_updated', handleStatusUpdated);
      socket.off('new_comment', handleNewComment);
    };
  }, [fetchLaporan]);

  const handleDelete = (id, status) => {
    if (status !== 'menunggu') { Alert.alert('Tidak Bisa Dihapus', 'Hanya laporan "Menunggu" yang bisa dihapus.'); return; }
    Alert.alert('Hapus Laporan', 'Yakin ingin menghapus laporan ini?', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Hapus', style: 'destructive', onPress: async () => {
        try { await deleteLaporanApi(id); fetchLaporan(); }
        catch (e) { Alert.alert('Gagal', 'Gagal menghapus laporan'); }
      }},
    ]);
  };

  const filtered = filterStatus ? laporan.filter(l => l.status === filterStatus) : laporan;

  const renderItem = ({ item }) => {
    const cfg = STATUS_CONFIG[item.status] || STATUS_CONFIG.menunggu;
    return (
      <View style={s.card}>
        <TouchableOpacity onPress={() => router.push(`/laporan/${item.id}`)} style={s.cardBody}>
          <View style={s.cardHeader}>
            <View style={[s.statusBadge, { backgroundColor: cfg.bg }]}>
              <Text style={[s.statusText, { color: cfg.text }]}>{cfg.label}</Text>
            </View>
            <Text style={s.cardDate}>
              {item.created_at ? format(new Date(item.created_at), 'dd MMM yyyy', { locale: idLocale }) : ''}
            </Text>
          </View>
          <Text style={s.cardJudul} numberOfLines={1}>{item.judul}</Text>
          <View style={s.cardMeta}>
            <View style={[s.kategoriBadge]}>
              <Text style={s.kategoriText}>{item.kategori}</Text>
            </View>
          </View>
        </TouchableOpacity>
        <View style={s.cardActions}>
          <TouchableOpacity onPress={() => router.push(`/laporan/${item.id}`)} style={s.actionDetail}>
            <Text style={s.actionDetailText}>Lihat Detail</Text>
          </TouchableOpacity>
          {item.status === 'menunggu' && (
            <TouchableOpacity onPress={() => handleDelete(item.id, item.status)} style={s.actionDelete}>
              <Ionicons name="trash-outline" size={14} color="#EF4444" />
              <Text style={s.actionDeleteText}>Hapus</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  return (
    <View style={s.container}>
      <View style={[s.header, { paddingTop: insets.top + 8 }]}>
        <Text style={s.headerTitle}>Laporan Saya</Text>
        <Text style={s.headerSub}>{laporan.length} total laporan</Text>
      </View>

      <View style={s.filterWrap}>
        <FlatList
          data={Object.keys(STATUS_LABELS)}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={item => item}
          contentContainerStyle={{ paddingHorizontal: 14, paddingVertical: 10, gap: 8 }}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => setFilterStatus(item)}
              style={[s.chip, filterStatus === item && s.chipActive]}
            >
              <Text style={[s.chipText, filterStatus === item && s.chipTextActive]}>
                {STATUS_LABELS[item]}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {loading ? (
        <View style={s.centered}><ActivityIndicator size="large" color={C.primary} /></View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={item => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={{ paddingTop: 12, paddingBottom: insets.bottom + 20 }}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchLaporan(); }} colors={[C.primary]} tintColor={C.primary} />}
          ListEmptyComponent={<EmptyState icon="document-text-outline" title="Belum Ada Laporan" message="Belum ada laporan. Buat laporan pertama kamu!" />}
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: { backgroundColor: C.bgCard, paddingHorizontal: 16, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: C.border },
  headerTitle: { color: C.white, fontSize: 20, fontWeight: '700' },
  headerSub: { color: C.textMuted, fontSize: 12, marginTop: 2 },
  filterWrap: { backgroundColor: C.bgCard, borderBottomWidth: 1, borderBottomColor: C.border },
  chip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999, backgroundColor: C.bgCardAlt, borderWidth: 1, borderColor: C.border },
  chipActive: { backgroundColor: C.primaryAlpha, borderColor: C.primary },
  chipText: { fontSize: 12, fontWeight: '600', color: C.textMuted },
  chipTextActive: { color: C.primary, fontWeight: '700' },
  card: { backgroundColor: C.bgCard, borderRadius: 16, marginHorizontal: 16, marginBottom: 12, borderWidth: 1, borderColor: C.border, overflow: 'hidden' },
  cardBody: { padding: 16 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  statusText: { fontSize: 11, fontWeight: '700' },
  cardDate: { color: C.textMuted, fontSize: 11, fontWeight: '600' },
  cardJudul: { color: C.white, fontSize: 15, fontWeight: '700', marginBottom: 8 },
  cardMeta: { flexDirection: 'row' },
  kategoriBadge: { backgroundColor: C.primaryAlpha, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  kategoriText: { color: C.primary, fontSize: 10, fontWeight: '700', textTransform: 'uppercase' },
  cardActions: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: C.border },
  actionDetail: { flex: 1, paddingVertical: 12, alignItems: 'center', borderRightWidth: 1, borderRightColor: C.border },
  actionDetailText: { color: C.primary, fontSize: 13, fontWeight: '600' },
  actionDelete: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 20, paddingVertical: 12 },
  actionDeleteText: { color: '#EF4444', fontSize: 13, fontWeight: '600' },
});
