import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  KeyboardAvoidingView, Platform, ScrollView, Alert,
  StyleSheet, ActivityIndicator
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../src/context/AuthContext';
import { loginApi } from '../../src/api/authApi';
import { getApiErrorMessage } from '../../src/api/axiosInstance';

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

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password;
    if (!cleanEmail || !cleanPassword) {
      Alert.alert('Peringatan', 'Email dan password wajib diisi!');
      return;
    }
    setLoading(true);
    try {
      const res = await loginApi(cleanEmail, cleanPassword);
      const payload = res.data?.data;
      if (!payload?.token || !payload?.user) {
        Alert.alert('Login Gagal', 'Respons server tidak valid. Periksa URL API di file .env.');
        return;
      }
      if (payload.user.role !== 'warga') {
        Alert.alert(
          'Gunakan Web Desktop',
          'Akun Admin dan Super Admin hanya dapat diakses melalui website SURGA di browser komputer.'
        );
        return;
      }
      await login(payload.token, payload.user);
      router.replace('/(warga)/dashboard');
    } catch (err) {
      if (err.response?.status === 403) {
        Alert.alert(
          'Akun Belum Aktif',
          'Akun kamu belum diverifikasi OTP atau masih non-aktif. Selesaikan pendaftaran atau hubungi admin.'
        );
        return;
      }
      Alert.alert('Login Gagal', getApiErrorMessage(err, 'Periksa email dan password Anda.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={s.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingBottom: insets.bottom + 20 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        {/* Header */}
        <View style={[s.header, { paddingTop: insets.top + 20 }]}>
          <View style={s.logoBox}>
            <Ionicons name="megaphone" size={28} color={C.primary} />
          </View>
          <Text style={s.logoText}>SURGA</Text>
          <Text style={s.logoSub}>SuaraWarga — Masuk ke Akun Anda</Text>

          {/* Badge */}
          <View style={s.badge}>
            <Ionicons name="shield-checkmark" size={13} color={C.primary} />
            <Text style={s.badgeText}>Sistem Resmi Warga RW</Text>
          </View>
        </View>

        <View style={s.form}>
          <Text style={s.formTitle}>Selamat Datang</Text>
          <Text style={s.formSub}>Masuk untuk melanjutkan ke platform pengaduan</Text>

          {/* Email */}
          <Text style={s.label}>Email</Text>
          <View style={s.inputRow}>
            <Ionicons name="mail-outline" size={18} color={C.textMuted} />
            <TextInput
              style={s.input}
              placeholder="email@contoh.com"
              placeholderTextColor={C.textMuted}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              returnKeyType="next"
              blurOnSubmit={false}
            />
          </View>

          {/* Password */}
          <Text style={s.label}>Password</Text>
          <View style={s.inputRow}>
            <Ionicons name="lock-closed-outline" size={18} color={C.textMuted} />
            <TextInput
              style={s.input}
              placeholder="Masukkan password"
              placeholderTextColor={C.textMuted}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="password"
              textContentType="password"
              returnKeyType="done"
              onSubmitEditing={handleLogin}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <Ionicons name={showPassword ? 'eye-outline' : 'eye-off-outline'} size={18} color={C.textMuted} />
            </TouchableOpacity>
          </View>

          {/* Login Button */}
          <TouchableOpacity
            onPress={handleLogin}
            disabled={loading}
            style={[s.btnPrimary, loading && s.btnDisabled]}
          >
            {loading
              ? <ActivityIndicator color={C.bg} />
              : <Text style={s.btnPrimaryText}>Masuk</Text>
            }
          </TouchableOpacity>

          {/* Divider */}
          <View style={s.dividerRow}>
            <View style={s.divider} />
            <Text style={s.dividerText}>atau</Text>
            <View style={s.divider} />
          </View>

          {/* Register */}
          <TouchableOpacity onPress={() => router.push('/(auth)/daftar')} style={s.btnOutline}>
            <Text style={s.btnOutlineText}>Daftar Akun Baru</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.push('/laporan')} style={s.linkBtn}>
            <Text style={s.linkText}>Lihat laporan tanpa masuk →</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  header: { backgroundColor: C.bgCard, paddingHorizontal: 24, paddingBottom: 36, borderBottomWidth: 1, borderBottomColor: C.border, alignItems: 'center' },
  logoBox: { width: 64, height: 64, borderRadius: 20, backgroundColor: C.primaryAlpha, borderWidth: 1, borderColor: C.primary + '40', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  logoText: { color: C.white, fontSize: 28, fontWeight: '800' },
  logoSub: { color: C.textMuted, fontSize: 13, marginTop: 4, marginBottom: 16 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: C.primaryAlpha, borderWidth: 1, borderColor: C.primary + '40', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
  badgeText: { color: C.primary, fontSize: 12, fontWeight: '600' },
  form: { paddingHorizontal: 24, paddingTop: 28 },
  formTitle: { fontSize: 24, fontWeight: '700', color: C.white, marginBottom: 4 },
  formSub: { fontSize: 13, color: C.textMuted, marginBottom: 28 },
  label: { fontSize: 14, fontWeight: '500', color: C.textMuted, marginBottom: 8 },
  inputRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: C.border, borderRadius: 12, backgroundColor: C.bgCard, paddingHorizontal: 16, height: 52, marginBottom: 16, gap: 10 },
  input: { flex: 1, fontSize: 16, color: C.textMain, paddingVertical: Platform.OS === 'android' ? 0 : 12, height: '100%' },
  btnPrimary: { backgroundColor: C.primary, borderRadius: 10, height: 52, alignItems: 'center', justifyContent: 'center', marginTop: 8, marginBottom: 20 },
  btnDisabled: { opacity: 0.6 },
  btnPrimaryText: { color: C.bg, fontWeight: '700', fontSize: 16 },
  dividerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  divider: { flex: 1, height: 1, backgroundColor: C.border },
  dividerText: { marginHorizontal: 16, color: C.textMuted, fontSize: 13 },
  btnOutline: { borderWidth: 1.5, borderColor: C.border, borderRadius: 10, height: 52, alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  btnOutlineText: { color: C.textMain, fontWeight: '600', fontSize: 15 },
  linkBtn: { alignItems: 'center', paddingVertical: 8 },
  linkText: { color: C.textMuted, fontSize: 13 },
});
