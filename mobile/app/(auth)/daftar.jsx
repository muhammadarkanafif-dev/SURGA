import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  KeyboardAvoidingView, Platform, ScrollView, Alert,
  StyleSheet, ActivityIndicator
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { daftarApi, verifyOtpApi } from '../../src/api/authApi';
import { getWilayahApi } from '../../src/api/wilayahApi';
import { getApiErrorMessage } from '../../src/api/axiosInstance';

const C = {
  bg: '#0F1117',
  bgCard: '#1A1A2E',
  bgCardAlt: '#16213E',
  primary: '#56DFCF',
  primaryAlpha: 'rgba(86,223,207,0.15)',
  white: '#FFFFFF',
  textMain: '#E2E8F0',
  textMuted: '#94A3B8',
  textSub: '#CBD5E1',
  border: '#2A2A4A',
  warning: '#F59E0B',
  warningAlpha: 'rgba(245,158,11,0.1)',
};

export default function DaftarScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [nik, setNik] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpHint, setOtpHint] = useState('');
  const [address, setAddress] = useState('');
  const [wilayahList, setWilayahList] = useState([]);
  const [selectedRW, setSelectedRW] = useState('');
  const [selectedRT, setSelectedRT] = useState('');
  const [showRWPicker, setShowRWPicker] = useState(false);
  const [showRTPicker, setShowRTPicker] = useState(false);

  useEffect(() => {
    getWilayahApi().then((res) => setWilayahList(res.data?.data || [])).catch(() => {});
  }, []);

  const rwList = [...new Set(wilayahList.map((w) => w.rw))];
  const rtList = wilayahList.filter((w) => w.rw === selectedRW).map((w) => w.rt);

  const handleDaftar = async () => {
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.trim();
    const cleanNik = nik.trim();
    if (!cleanName || !cleanEmail || !cleanPhone || !cleanNik || !password) {
      Alert.alert('Peringatan', 'Semua kolom wajib diisi!'); return;
    }
    if (cleanNik.length !== 16) { Alert.alert('Peringatan', 'NIK harus 16 digit!'); return; }
    setLoading(true);
    try {
      const res = await daftarApi({
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        nik: cleanNik,
        password,
      });
      setOtpHint(res.data?.data?.otp || '');
      setStep(2);
    } catch (err) {
      Alert.alert('Gagal', getApiErrorMessage(err, 'Pendaftaran gagal'));
    } finally { setLoading(false); }
  };

  const handleVerify = async () => {
    const cleanOtp = otp.trim();
    if (!cleanOtp || cleanOtp.length !== 6) { Alert.alert('Peringatan', 'Masukkan kode OTP 6 digit!'); return; }
    setLoading(true);
    try {
      await verifyOtpApi({
        email: email.trim().toLowerCase(),
        otp: cleanOtp,
        rw: selectedRW,
        rt: selectedRT,
        address: address.trim(),
      });
      Alert.alert('Berhasil!', 'Akun Anda sudah aktif. Silakan login.', [
        { text: 'Login', onPress: () => router.replace('/(auth)/login') },
      ]);
    } catch (err) {
      Alert.alert('Gagal', getApiErrorMessage(err, 'Verifikasi OTP gagal'));
    } finally { setLoading(false); }
  };

  const Field = ({ label, icon, ...props }) => (
    <View style={{ marginBottom: 14 }}>
      <Text style={s.label}>{label}</Text>
      <View style={s.inputRow}>
        <Ionicons name={icon} size={17} color={C.textMuted} />
        <TextInput
          style={s.input}
          placeholderTextColor={C.textMuted}
          autoCorrect={false}
          autoCapitalize="none"
          {...props}
        />
      </View>
    </View>
  );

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
        <View style={[s.header, { paddingTop: insets.top + 14 }]}>
          <TouchableOpacity onPress={() => step === 2 ? setStep(1) : router.back()} style={{ marginBottom: 14 }}>
            <Ionicons name="arrow-back" size={24} color={C.textMain} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Daftar Akun</Text>
          <Text style={s.headerSub}>
            Langkah {step} dari 2 — {step === 1 ? 'Informasi Dasar' : 'Verifikasi & Alamat'}
          </Text>
          <View style={s.stepsRow}>
            {[1, 2].map((n) => (
              <View key={n} style={[s.stepBar, { backgroundColor: n <= step ? C.primary : C.border }]} />
            ))}
          </View>
        </View>

        <View style={s.form}>
          {step === 1 ? (
            <>
              <Field label="Nama Lengkap" icon="person-outline" placeholder="Nama lengkap Anda" value={name} onChangeText={setName} autoCapitalize="words" returnKeyType="next" />
              <Field label="Email" icon="mail-outline" placeholder="email@contoh.com" value={email} onChangeText={setEmail} keyboardType="email-address" autoComplete="email" returnKeyType="next" />
              <Field label="No. Telepon" icon="call-outline" placeholder="08xx-xxxx-xxxx" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
              <Field label="NIK (16 Digit)" icon="card-outline" placeholder="1234567890123456" value={nik} onChangeText={setNik} keyboardType="numeric" maxLength={16} />

              <Text style={s.label}>Password</Text>
              <View style={[s.inputRow, { marginBottom: 24 }]}>
                <Ionicons name="lock-closed-outline" size={17} color={C.textMuted} />
                <TextInput
                  style={s.input}
                  placeholder="Minimal 6 karakter"
                  placeholderTextColor={C.textMuted}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoComplete="password-new"
                  returnKeyType="done"
                  onSubmitEditing={handleDaftar}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                  <Ionicons name={showPassword ? 'eye-outline' : 'eye-off-outline'} size={17} color={C.textMuted} />
                </TouchableOpacity>
              </View>

              <TouchableOpacity onPress={handleDaftar} disabled={loading} style={[s.btn, loading && s.btnDisabled]}>
                {loading ? <ActivityIndicator color={C.bg} /> : <Text style={s.btnText}>Lanjutkan</Text>}
              </TouchableOpacity>

              <TouchableOpacity onPress={() => router.push('/(auth)/login')} style={s.linkBtn}>
                <Text style={s.linkText}>Sudah punya akun? <Text style={{ color: C.primary, fontWeight: '600' }}>Masuk</Text></Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              {otpHint ? (
                <View style={s.otpHintBox}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                    <Ionicons name="information-circle" size={15} color={C.warning} />
                    <Text style={s.otpHintTitle}>Mode Testing — OTP kamu:</Text>
                  </View>
                  <Text style={s.otpHintCode}>{otpHint}</Text>
                </View>
              ) : null}

              <Field label="Kode OTP (6 digit)" icon="keypad-outline" placeholder="123456" value={otp} onChangeText={setOtp} keyboardType="numeric" maxLength={6} />

              {/* RW */}
              <View style={{ marginBottom: 14 }}>
                <Text style={s.label}>RW</Text>
                <TouchableOpacity onPress={() => setShowRWPicker(!showRWPicker)} style={s.inputRow}>
                  <Ionicons name="location-outline" size={17} color={C.textMuted} />
                  <Text style={[s.input, { color: selectedRW ? C.textMain : C.textMuted }]}>
                    {selectedRW ? `RW ${selectedRW}` : 'Pilih RW'}
                  </Text>
                  <Ionicons name="chevron-down" size={17} color={C.textMuted} />
                </TouchableOpacity>
                {showRWPicker && (
                  <View style={s.picker}>
                    {rwList.map((rw) => (
                      <TouchableOpacity key={rw} onPress={() => { setSelectedRW(rw); setSelectedRT(''); setShowRWPicker(false); }} style={s.pickerItem}>
                        <Text style={s.pickerText}>RW {rw}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>

              {/* RT */}
              <View style={{ marginBottom: 14 }}>
                <Text style={s.label}>RT</Text>
                <TouchableOpacity onPress={() => selectedRW && setShowRTPicker(!showRTPicker)} style={[s.inputRow, !selectedRW && { opacity: 0.4 }]}>
                  <Ionicons name="home-outline" size={17} color={C.textMuted} />
                  <Text style={[s.input, { color: selectedRT ? C.textMain : C.textMuted }]}>
                    {selectedRT ? `RT ${selectedRT}` : 'Pilih RT'}
                  </Text>
                  <Ionicons name="chevron-down" size={17} color={C.textMuted} />
                </TouchableOpacity>
                {showRTPicker && (
                  <View style={s.picker}>
                    {rtList.map((rt) => (
                      <TouchableOpacity key={rt} onPress={() => { setSelectedRT(rt); setShowRTPicker(false); }} style={s.pickerItem}>
                        <Text style={s.pickerText}>RT {rt}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>

              <Field label="Alamat Lengkap" icon="map-outline" placeholder="Jl. Contoh No. 1" value={address} onChangeText={setAddress} multiline />

              <TouchableOpacity onPress={handleVerify} disabled={loading} style={[s.btn, { marginTop: 8 }, loading && s.btnDisabled]}>
                {loading ? <ActivityIndicator color={C.bg} /> : <Text style={s.btnText}>Verifikasi & Aktivasi</Text>}
              </TouchableOpacity>
            </>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  header: { backgroundColor: C.bgCard, paddingHorizontal: 22, paddingBottom: 28, borderBottomWidth: 1, borderBottomColor: C.border },
  headerTitle: { color: C.white, fontSize: 24, fontWeight: '700' },
  headerSub: { color: C.textMuted, fontSize: 13, marginTop: 4, marginBottom: 16 },
  stepsRow: { flexDirection: 'row', gap: 8 },
  stepBar: { flex: 1, height: 5, borderRadius: 999 },
  form: { paddingHorizontal: 22, paddingTop: 24 },
  label: { fontSize: 13, fontWeight: '500', color: C.textSub, marginBottom: 7 },
  inputRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: C.border, borderRadius: 10, backgroundColor: C.bgCard, paddingHorizontal: 14, height: 50, gap: 10, marginBottom: 0 },
  input: { flex: 1, fontSize: 16, color: C.textMain, paddingVertical: Platform.OS === 'android' ? 0 : 10, height: '100%' },
  btn: { backgroundColor: C.primary, borderRadius: 10, height: 52, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  btnDisabled: { opacity: 0.6 },
  btnText: { color: C.bg, fontWeight: '700', fontSize: 15 },
  linkBtn: { alignItems: 'center', paddingVertical: 10 },
  linkText: { color: C.textMuted, fontSize: 13 },
  otpHintBox: { backgroundColor: C.warningAlpha, borderWidth: 1, borderColor: C.warning + '40', borderRadius: 12, padding: 14, marginBottom: 18 },
  otpHintTitle: { color: C.warning, fontWeight: '600', fontSize: 13 },
  otpHintCode: { color: C.warning, fontSize: 22, fontWeight: '800', marginTop: 4 },
  picker: { borderWidth: 1, borderColor: C.border, borderRadius: 10, backgroundColor: C.bgCard, marginTop: 4, overflow: 'hidden' },
  pickerItem: { paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.border },
  pickerText: { color: C.textSub, fontSize: 14 },
});
