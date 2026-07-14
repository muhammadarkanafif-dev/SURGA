import React, { useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import { useNotifications } from '../../src/context/NotificationContext';
import EmptyState from '../../src/components/EmptyState';

const C = {
  bg: '#0F1117', bgCard: '#1A1A2E', bgCardAlt: '#16213E',
  primary: '#56DFCF', primaryAlpha: 'rgba(86,223,207,0.15)',
  white: '#FFFFFF', textMain: '#E2E8F0', textMuted: '#94A3B8', border: '#2A2A4A',
};

const NOTIF_ICONS = {
  STATUS_UPDATE: { icon: 'refresh-circle', color: '#3B82F6' },
  NEW_COMMENT:   { icon: 'chatbubble',     color: '#8B5CF6' },
  HOAX_FLAG:     { icon: 'warning',        color: '#F59E0B' },
  AUTO_HOAX:     { icon: 'alert-circle',   color: '#EF4444' },
};

export default function NotifikasiScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { notifications, unreadCount, fetchNotifications, markOneRead, markAllRead } = useNotifications();

  useEffect(() => { fetchNotifications(); }, []);

  const renderItem = ({ item }) => {
    const cfg = NOTIF_ICONS[item.type] || { icon: 'notifications', color: C.textMuted };
    return (
      <TouchableOpacity
        onPress={() => { markOneRead(item.id); if (item.reference_id) router.push(`/laporan/${item.reference_id}`); }}
        style={[s.notifItem, !item.is_read && s.notifItemUnread]}
      >
        <View style={[s.notifIcon, { backgroundColor: cfg.color + '20' }]}>
          <Ionicons name={cfg.icon} size={20} color={cfg.color} />
        </View>
        <View style={s.notifBody}>
          <Text style={[s.notifMsg, { fontWeight: item.is_read ? '400' : '700' }]}>{item.message}</Text>
          <Text style={s.notifTime}>
            {item.created_at ? format(new Date(item.created_at), 'dd MMM yyyy · HH:mm', { locale: idLocale }) : ''}
          </Text>
        </View>
        {!item.is_read && <View style={s.dot} />}
      </TouchableOpacity>
    );
  };

  return (
    <View style={s.container}>
      <View style={[s.header, { paddingTop: insets.top + 8 }]}>
        <View>
          <Text style={s.headerTitle}>Notifikasi</Text>
          {unreadCount > 0 && <Text style={s.headerSub}>{unreadCount} belum dibaca</Text>}
        </View>
        {unreadCount > 0 && (
          <TouchableOpacity onPress={markAllRead} style={s.markAllBtn}>
            <Text style={s.markAllText}>Tandai Semua</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={notifications}
        keyExtractor={item => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={<EmptyState icon="notifications-outline" title="Belum Ada Notifikasi" message="Notifikasi update laporan Anda akan muncul di sini" />}
      />
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  header: { backgroundColor: C.bgCard, paddingHorizontal: 16, paddingBottom: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: C.border },
  headerTitle: { color: C.white, fontSize: 20, fontWeight: '700' },
  headerSub: { color: C.textMuted, fontSize: 12, marginTop: 2 },
  markAllBtn: { backgroundColor: C.primaryAlpha, borderWidth: 1, borderColor: C.primary + '40', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
  markAllText: { color: C.primary, fontSize: 12, fontWeight: '600' },
  notifItem: { flexDirection: 'row', alignItems: 'flex-start', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.border, backgroundColor: C.bg },
  notifItemUnread: { backgroundColor: C.bgCard },
  notifIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginRight: 12, marginTop: 2 },
  notifBody: { flex: 1 },
  notifMsg: { color: C.textMain, fontSize: 14, lineHeight: 20 },
  notifTime: { color: C.textMuted, fontSize: 12, marginTop: 4 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.primary, marginTop: 6, marginLeft: 8 },
});
