import React from 'react';
import { View, Text, TouchableOpacity, StatusBar, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function Header({ title, showBack = false, rightAction, rightIcon }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={[s.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor="#1e40af" />
      <View style={s.inner}>
        {showBack && (
          <TouchableOpacity onPress={() => router.back()} style={s.backBtn} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Ionicons name="arrow-back" size={22} color="white" />
          </TouchableOpacity>
        )}
        <Text style={s.title} numberOfLines={1}>{title}</Text>
        {rightAction && (
          <TouchableOpacity onPress={rightAction} style={s.rightBtn}>
            <Ionicons name={rightIcon || 'ellipsis-vertical'} size={22} color="white" />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  container: { backgroundColor: '#1e40af', paddingHorizontal: 16, paddingBottom: 16 },
  inner: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  backBtn: { marginRight: 12, padding: 4 },
  title: { color: 'white', fontSize: 20, fontWeight: '700', flex: 1 },
  rightBtn: { padding: 4, marginLeft: 8 },
});
