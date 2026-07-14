import React from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import StatusBadge from './StatusBadge';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

import { getUploadUrl } from '../utils/mediaUrl';

export default function LaporanCard({ laporan, onPress }) {
  const router = useRouter();

  const handlePress = () => {
    if (onPress) onPress(laporan);
    else router.push(`/laporan/${laporan.id}`);
  };

  const formattedDate = laporan.created_at
    ? format(new Date(laporan.created_at), 'dd MMM yyyy', { locale: id })
    : '';

  return (
    <TouchableOpacity onPress={handlePress} style={s.card}>
      {laporan.foto && (
        <Image source={{ uri: getUploadUrl(laporan.foto) }} style={s.foto} resizeMode="cover" />
      )}
      <View style={s.body}>
        <View style={s.topRow}>
          <StatusBadge status={laporan.status} />
          <View style={s.kategoriRow}>
            <Ionicons name="folder-outline" size={12} color="#94a3b8" />
            <Text style={s.kategoriText}>{laporan.kategori}</Text>
          </View>
        </View>
        <Text style={s.judul} numberOfLines={2}>{laporan.judul}</Text>
        <Text style={s.deskripsi} numberOfLines={2}>{laporan.deskripsi}</Text>
        <View style={s.footer}>
          <View style={s.authorRow}>
            <View style={s.avatar}>
              <Ionicons name="person" size={12} color="#1e40af" />
            </View>
            <Text style={s.authorName}>{laporan.user_name || 'Warga'}</Text>
          </View>
          <View style={s.metaRow}>
            <Ionicons name="chatbubble-outline" size={12} color="#94a3b8" />
            <Text style={s.metaText}>{laporan.komentar_count || 0}</Text>
            <Text style={[s.metaText, { marginLeft: 8 }]}>{formattedDate}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginHorizontal: 16,
    marginBottom: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  foto: { width: '100%', height: 160 },
  body: { padding: 16 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  kategoriRow: { flexDirection: 'row', alignItems: 'center' },
  kategoriText: { fontSize: 12, color: '#94a3b8', marginLeft: 4 },
  judul: { fontSize: 15, fontWeight: '700', color: '#1e293b', marginBottom: 4, lineHeight: 20 },
  deskripsi: { fontSize: 13, color: '#64748b', marginBottom: 12, lineHeight: 18 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  authorRow: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#dbeafe', alignItems: 'center', justifyContent: 'center', marginRight: 6 },
  authorName: { fontSize: 12, color: '#64748b' },
  metaRow: { flexDirection: 'row', alignItems: 'center' },
  metaText: { fontSize: 12, color: '#94a3b8', marginLeft: 4 },
});
