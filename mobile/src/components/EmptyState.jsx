import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function EmptyState({ icon = 'document-outline', title, message }) {
  return (
    <View style={s.container}>
      <View style={s.iconWrap}>
        <Ionicons name={icon} size={40} color="#93c5fd" />
      </View>
      {title && <Text style={s.title}>{title}</Text>}
      {message && <Text style={s.message}>{message}</Text>}
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 64, paddingHorizontal: 32 },
  iconWrap: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#eff6ff', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  title: { color: '#334155', fontWeight: '700', fontSize: 18, textAlign: 'center', marginBottom: 8 },
  message: { color: '#94a3b8', fontSize: 14, textAlign: 'center', lineHeight: 20 },
});
