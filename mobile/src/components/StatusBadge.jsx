import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { STATUS_COLORS, STATUS_LABELS } from '../constants/theme';

export default function StatusBadge({ status, size = 'sm' }) {
  const color = STATUS_COLORS[status] || '#94a3b8';
  const label = STATUS_LABELS[status] || status;
  const isSmall = size === 'sm';

  return (
    <View style={[s.badge, {
      backgroundColor: color + '20',
      borderColor: color,
      paddingHorizontal: isSmall ? 8 : 12,
      paddingVertical: isSmall ? 2 : 4,
    }]}>
      <Text style={[s.label, { color, fontSize: isSmall ? 11 : 13 }]}>{label}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  badge: { borderWidth: 1, borderRadius: 999, alignSelf: 'flex-start' },
  label: { fontWeight: '600' },
});
