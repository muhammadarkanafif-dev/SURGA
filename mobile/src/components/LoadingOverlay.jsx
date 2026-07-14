import React from 'react';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';

export default function LoadingOverlay({ message = 'Memuat...' }) {
  return (
    <View style={s.container}>
      <ActivityIndicator size="large" color="#1e40af" />
      <Text style={s.text}>{message}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  text: { marginTop: 12, color: '#64748b', fontSize: 14 },
});
