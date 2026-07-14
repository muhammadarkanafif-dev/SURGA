import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  TextInput, RefreshControl, ActivityIndicator,
  StyleSheet, Image
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import { getSemuaLaporanApi } from '../../src/api/laporanApi';
import EmptyState from '../../src/components/EmptyState';
import { KATEGORI_LIST } from '../../src/constants/theme';
import socket from '../../src/socket/socketClient';
import { getUploadUrl } from '../../src/utils/mediaUrl';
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
  border: '#2A2A4A',
};


export default function LaporanPublikScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [laporan, setLaporan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [kategori, setKategori] = useState('');

  const fetchLaporan = useCallback(async () => {
    try {
      const res = await getSemuaLaporanApi({ search, kategori });
      setLaporan(res.data?.data || []);
    } catch (e) { }
    finally { setLoading(false); setRefreshing(false); }
  }, [search, kategori]);

  useEffect(() => {
    const t = setTimeout(fetchLaporan, 300);
    return () => clearTimeout(t);
  }, [fetchLaporan]);

  // Realtime: laporan baru masuk, status berubah
  useEffect(() => {
    if (!socket.connected) socket.connect();

    const handleNewReport = (newReport) => {
      setLaporan(prev => [newReport, ...prev]);
    };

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

    socket.on('new_report', handleNewReport);
    socket.on('status_updated', handleStatusUpdated);
    socket.on('new_comment', handleNewComment);

    return () => {
      socket.off('new_report', handleNewReport);
      socket.off('status_updated', handleStatusUpdated);
      socket.off('new_comment', handleNewComment);
    };
  }, []);

  const categories = ['', ...KATEGORI_LIST];

  const renderItem = ({ item }) => {
    const cfg = STATUS_CONFIG[item.status] || STATUS_CONFIG.menunggu;
    return (
      <TouchableOpacity
        onPress={() => router.push(`/laporan/${item.id}`)}
        style={s.card}
        activeOpacity={0.85}
      >
        {item.foto ? (
          <Image source={{ uri: getUploadUrl(item.foto) }} style={s.cardFoto} resizeMode="cover" />
        ) : (
          <View style={[s.cardFoto, s.cardFotoEmpty]}>
            <Ionicons name="image-outline" size={28} color={C.textMuted} />
          </View>
        )}
        <View style={s.cardBody}>
          <View style={s.cardTop}>
            <View style={[s.statusBadge, { backgroundColor: cfg.bg }]}>
              <Text style={[s.statusText, { color: cfg.text }]}>{cfg.label}</Text>
            </View>
            <View style={s.kategoriBadge}>
              <Text style={s.kategoriText}>{item.kategori}</Text>
            </View>
          </View>
          <Text style={s.cardJudul} numberOfLines={1}>{item.judul}</Text>
          <Text style={s.cardDesc} numberOfLines={2}>{item.deskripsi}</Text>
          <View style={s.cardMeta}>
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
  };

  return (
    <View style={s.container}>
      {/* Header */}
      <View style={[s.header, { paddingTop: insets.top + 12 }]}>
        <View style={s.headerTop}>
          <TouchableOpacity onPress={() => router.back()} style={s.backBtn}>
            <Ionicons name="arrow-back" size={22} color={C.textMain} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Laporan Publik</Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/login')} style={s.headerMasukBtn}>
            <Text style={s.headerMasukText}>Masuk</Text>
          </TouchableOpacity>
        </View>
        {/* Search */}
        <View style={s.searchRow}>
          <Ionicons name="search-outline" size={16} color={C.textMuted} />
          <TextInput
            style={s.searchInput}
            placeholder="Cari laporan..."
            placeholderTextColor={C.textMuted}
            value={search}
            onChangeText={setSearch}
          />
          {search ? (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close" size={16} color={C.textMuted} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {/* Category Filter */}
      <View style={s.filterWrap}>
        <FlatList
          data={categories}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item, i) => i.toString()}
          contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 10, gap: 8 }}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => setKategori(item)}
              style={[s.chip, kategori === item && s.chipActive]}
            >
              <Text style={[s.chipText, kategori === item && s.chipTextActive]}>
                {item || 'Semua'}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {loading ? (
        <View style={s.centered}>
          <ActivityIndicator size="large" color={C.primary} />
        </View>
      ) : (
        <FlatList
          data={laporan}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={{ paddingTop: 12, paddingBottom: insets.bottom + 20 }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => { setRefreshing(true); fetchLaporan(); }}
              colors={[C.primary]}
              tintColor={C.primary}
            />
          }
          ListEmptyComponent={
            <EmptyState
              icon="document-text-outline"
              title="Belum Ada Laporan"
              message="Belum ada laporan yang sesuai dengan pencarian Anda"
            />
          }
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 60 },
  // Header
  header: { backgroundColor: C.bgCard, paddingHorizontal: 16, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: C.border },
  headerTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  backBtn: { padding: 4, marginRight: 8 },
  headerTitle: { color: C.white, fontSize: 18, fontWeight: '700', flex: 1 },
  headerMasukBtn: { borderWidth: 1, borderColor: C.border, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  headerMasukText: { color: C.textMain, fontSize: 12, fontWeight: '600' },
  searchRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.bgCardAlt, borderWidth: 1, borderColor: C.border, borderRadius: 10, paddingHorizontal: 12, height: 44, gap: 8 },
  searchInput: { flex: 1, color: C.textMain, fontSize: 14 },
  // Filter
  filterWrap: { backgroundColor: C.bgCard, borderBottomWidth: 1, borderBottomColor: C.border },
  chip: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 999, backgroundColor: C.bgCardAlt, borderWidth: 1, borderColor: C.border },
  chipActive: { backgroundColor: C.primaryAlpha, borderColor: C.primary },
  chipText: { fontSize: 12, fontWeight: '500', color: C.textMuted },
  chipTextActive: { color: C.primary, fontWeight: '700' },
  // Card
  card: { backgroundColor: C.bgCard, borderRadius: 16, marginHorizontal: 16, marginBottom: 14, overflow: 'hidden', borderWidth: 1, borderColor: C.border },
  cardFoto: { width: '100%', height: 172 },
  cardFotoEmpty: { backgroundColor: C.bgCardAlt, alignItems: 'center', justifyContent: 'center' },
  cardBody: { padding: 14 },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  statusText: { fontSize: 10, fontWeight: '700' },
  kategoriBadge: { backgroundColor: C.primaryAlpha, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  kategoriText: { color: C.primary, fontSize: 10, fontWeight: '700', textTransform: 'uppercase' },
  cardJudul: { color: C.white, fontSize: 15, fontWeight: '700', marginBottom: 4 },
  cardDesc: { color: C.textMuted, fontSize: 12, lineHeight: 17, fontStyle: 'italic', marginBottom: 10 },
  cardMeta: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: C.border, paddingTop: 10 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { color: C.textMuted, fontSize: 11, fontWeight: '600' },
});
