import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput,
  Image, Alert, ActivityIndicator, KeyboardAvoidingView, Platform, StyleSheet
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../../src/context/AuthContext';
import { updateProfileApi } from '../../src/api/authApi';
import { getUploadUrl } from '../../src/utils/mediaUrl';

const C = {
  bg: '#0F1117', bgCard: '#1A1A2E', bgCardAlt: '#16213E',
  primary: '#56DFCF', primaryDark: '#2DB8A8', primaryAlpha: 'rgba(86,223,207,0.15)',
  white: '#FFFFFF', textMain: '#E2E8F0', textMuted: '#94A3B8', textSub: '#CBD5E1',
  border: '#2A2A4A', danger: '#EF4444',
};

export default function ProfilScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, logout, updateUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [avatar, setAvatar] = useState(null);
  const [loading, setLoading] = useState(false);

  const pickAvatar = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') { Alert.alert('Izin Ditolak', 'Izin galeri diperlukan.'); return; }
    const r = await ImagePicker.launchImageLibraryAsync({ quality: 0.8, allowsEditing: true, aspect: [1, 1] });
    if (!r.canceled) setAvatar(r.assets[0]);
  };

  const handleUpdate = async () => {
    if (!name.trim()) { Alert.alert('Peringatan', 'Nama tidak boleh kosong!'); return; }
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('name', name.trim());
      if (password) formData.append('password', password);
      if (avatar) formData.append('avatar', { uri: avatar.uri, name: `avatar-${Date.now()}.jpg`, type: 'image/jpeg' });
      const res = await updateProfileApi(formData);
      await updateUser(res.data.data);
      setPassword(''); setAvatar(null);
      Alert.alert('Berhasil', 'Profil berhasil diperbarui!');
    } catch (e) {
      Alert.alert('Gagal', e.response?.data?.message || 'Gagal memperbarui profil');
    } finally { setLoading(false); }
  };

  const handleLogout = () => {
    Alert.alert('Keluar', 'Yakin ingin keluar dari akun?', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Keluar', style: 'destructive', onPress: async () => { await logout(); router.replace('/(auth)/login'); } },
    ]);
  };

  const avatarUri = avatar ? avatar.uri : getUploadUrl(user?.avatar);

  const INFO = [
    { icon: 'card-outline', label: 'NIK', value: user?.nik || '-' },
    { icon: 'call-outline', label: 'Telepon', value: user?.phone || '-' },
    { icon: 'location-outline', label: 'RW/RT', value: user?.rw && user?.rt ? `RW ${user.rw} / RT ${user.rt}` : '-' },
    { icon: 'home-outline', label: 'Alamat', value: user?.address || '-' },
  ];

  return (
    <KeyboardAvoidingView style={s.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {/* Header */}
      <View style={[s.headerBg, { paddingTop: insets.top + 8 }]}>
        <Text style={s.headerTitle}>Profil Saya</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}>
        {/* Avatar Card */}
        <View style={s.avatarCard}>
          <TouchableOpacity onPress={pickAvatar} style={s.avatarWrap}>
            {avatarUri ? (
              <Image source={{ uri: avatarUri }} style={s.avatarImg} />
            ) : (
              <View style={s.avatarPlaceholder}>
                <Text style={s.avatarInitial}>{user?.name?.[0]?.toUpperCase() || 'W'}</Text>
              </View>
            )}
            <View style={s.avatarEditBadge}>
              <Ionicons name="camera" size={13} color={C.bg} />
            </View>
          </TouchableOpacity>
          <Text style={s.userName}>{user?.name}</Text>
          <Text style={s.userEmail}>{user?.email}</Text>
          <View style={s.roleBadge}>
            <Ionicons name="shield-checkmark" size={12} color={C.primary} />
            <Text style={s.roleText}>Warga RW</Text>
          </View>
        </View>

        {/* Info Akun */}
        <View style={s.card}>
          <Text style={s.cardTitle}>Informasi Akun</Text>
          {INFO.map((info, i) => (
            <View key={info.label} style={[s.infoRow, i < INFO.length - 1 && s.infoRowBorder]}>
              <View style={s.infoIconWrap}>
                <Ionicons name={info.icon} size={16} color={C.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.infoLabel}>{info.label}</Text>
                <Text style={s.infoValue}>{info.value}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Edit Form */}
        <View style={s.card}>
          <Text style={s.cardTitle}>Edit Profil</Text>

          <Text style={s.fieldLabel}>Nama Lengkap</Text>
          <View style={s.inputRow}>
            <Ionicons name="person-outline" size={16} color={C.textMuted} />
            <TextInput style={s.input} value={name} onChangeText={setName} placeholder="Nama lengkap" placeholderTextColor={C.textMuted} />
          </View>

          <Text style={[s.fieldLabel, { marginTop: 12 }]}>Password Baru (kosongkan jika tidak diubah)</Text>
          <View style={s.inputRow}>
            <Ionicons name="lock-closed-outline" size={16} color={C.textMuted} />
            <TextInput style={s.input} value={password} onChangeText={setPassword} placeholder="Password baru" placeholderTextColor={C.textMuted} secureTextEntry={!showPassword} />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <Ionicons name={showPassword ? 'eye-outline' : 'eye-off-outline'} size={16} color={C.textMuted} />
            </TouchableOpacity>
          </View>

          <TouchableOpacity onPress={handleUpdate} disabled={loading} style={[s.btn, { opacity: loading ? 0.7 : 1, marginTop: 16 }]}>
            {loading ? <ActivityIndicator color={C.bg} /> : <Text style={s.btnText}>Simpan Perubahan</Text>}
          </TouchableOpacity>
        </View>

        {/* Logout */}
        <TouchableOpacity onPress={handleLogout} style={s.logoutBtn}>
          <Ionicons name="log-out-outline" size={18} color={C.danger} />
          <Text style={s.logoutText}>Keluar dari Akun</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  headerBg: { backgroundColor: C.bgCard, paddingHorizontal: 16, paddingBottom: 60, borderBottomWidth: 1, borderBottomColor: C.border },
  headerTitle: { color: C.white, fontSize: 20, fontWeight: '700' },
  avatarCard: { marginHorizontal: 16, marginTop: -40, backgroundColor: C.bgCard, borderRadius: 20, padding: 20, alignItems: 'center', borderWidth: 1, borderColor: C.border, marginBottom: 14 },
  avatarWrap: { position: 'relative', marginBottom: 12 },
  avatarImg: { width: 84, height: 84, borderRadius: 42, borderWidth: 2, borderColor: C.primary },
  avatarPlaceholder: { width: 84, height: 84, borderRadius: 42, backgroundColor: C.primaryAlpha, borderWidth: 2, borderColor: C.primary, alignItems: 'center', justifyContent: 'center' },
  avatarInitial: { color: C.primary, fontSize: 32, fontWeight: '800' },
  avatarEditBadge: { position: 'absolute', bottom: 0, right: 0, width: 26, height: 26, borderRadius: 13, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: C.bgCard },
  userName: { color: C.white, fontSize: 18, fontWeight: '700', marginBottom: 2 },
  userEmail: { color: C.textMuted, fontSize: 13, marginBottom: 10 },
  roleBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: C.primaryAlpha, borderWidth: 1, borderColor: C.primary + '40', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 999 },
  roleText: { color: C.primary, fontSize: 12, fontWeight: '600' },
  card: { marginHorizontal: 16, backgroundColor: C.bgCard, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: C.border, marginBottom: 12 },
  cardTitle: { color: C.white, fontSize: 14, fontWeight: '700', marginBottom: 14 },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 10 },
  infoRowBorder: { borderBottomWidth: 1, borderBottomColor: C.border },
  infoIconWrap: { width: 32, height: 32, borderRadius: 8, backgroundColor: C.primaryAlpha, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  infoLabel: { color: C.textMuted, fontSize: 11, marginBottom: 2 },
  infoValue: { color: C.textSub, fontSize: 14 },
  fieldLabel: { color: C.textMuted, fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 },
  inputRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: C.border, borderRadius: 10, backgroundColor: C.bgCardAlt, paddingHorizontal: 14, height: 50, gap: 10 },
  input: { flex: 1, fontSize: 14, color: C.textMain },
  btn: { backgroundColor: C.primary, borderRadius: 10, height: 50, alignItems: 'center', justifyContent: 'center' },
  btnText: { color: C.bg, fontWeight: '700', fontSize: 14 },
  logoutBtn: { marginHorizontal: 16, borderWidth: 1, borderColor: C.danger + '40', backgroundColor: 'rgba(239,68,68,0.08)', borderRadius: 14, height: 50, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 },
  logoutText: { color: C.danger, fontWeight: '700', fontSize: 14 },
});
