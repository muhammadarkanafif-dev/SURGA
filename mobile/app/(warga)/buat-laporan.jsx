import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput,
  Image, Alert, ActivityIndicator, KeyboardAvoidingView,
  Platform, StyleSheet
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import MapView, { Marker, UrlTile } from 'react-native-maps';
import { buatLaporanApi } from '../../src/api/laporanApi';
import { KATEGORI_LIST } from '../../src/constants/theme';
import socket from '../../src/socket/socketClient';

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
  textSub: '#CBD5E1',
  border: '#2A2A4A',
  warning: '#F59E0B',
  danger: '#EF4444',
};

const STEPS = ['Kategori', 'Lokasi', 'Detail', 'Review'];

export default function BuatLaporanScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const mapRef = React.useRef(null);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [kategori, setKategori] = useState('');
  const [judul, setJudul] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [foto, setFoto] = useState(null);
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [gettingLocation, setGettingLocation] = useState(false);

  // Socket connection for realtime preview
  useEffect(() => {
    if (!socket.connected) socket.connect();
    return () => {
      // Keep socket connected for other screens
    };
  }, []);

  const getLocation = async () => {
    setGettingLocation(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') { Alert.alert('Izin Ditolak', 'Izin lokasi diperlukan.'); return; }
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      const { latitude: lat, longitude: lng } = loc.coords;
      setLatitude(lat.toFixed(6));
      setLongitude(lng.toFixed(6));

      // Animate map to current location
      mapRef.current?.animateToRegion({
        latitude: lat,
        longitude: lng,
        latitudeDelta: 0.005,
        longitudeDelta: 0.005,
      }, 1000);
    } catch (e) { Alert.alert('Gagal', 'Tidak bisa mendapatkan lokasi.'); }
    finally { setGettingLocation(false); }
  };

  const showImagePicker = () => {
    Alert.alert('Pilih Foto', 'Dari mana?', [
      {
        text: 'Kamera', onPress: async () => {
          const { status } = await ImagePicker.requestCameraPermissionsAsync();
          if (status !== 'granted') { Alert.alert('Izin Ditolak', 'Izin kamera diperlukan.'); return; }
          const r = await ImagePicker.launchCameraAsync({ quality: 0.8, allowsEditing: true });
          if (!r.canceled) setFoto(r.assets[0]);
        }
      },
      {
        text: 'Galeri', onPress: async () => {
          const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
          if (status !== 'granted') { Alert.alert('Izin Ditolak', 'Izin galeri diperlukan.'); return; }
          const r = await ImagePicker.launchImageLibraryAsync({ quality: 0.8, allowsEditing: true });
          if (!r.canceled) setFoto(r.assets[0]);
        }
      },
      { text: 'Batal', style: 'cancel' },
    ]);
  };

  const handleNext = () => {
    if (step === 1 && !kategori) { Alert.alert('Peringatan', 'Pilih kategori terlebih dahulu!'); return; }
    if (step === 3 && (!judul.trim() || !deskripsi.trim())) { Alert.alert('Peringatan', 'Judul dan deskripsi wajib diisi!'); return; }
    if (step < 4) setStep(step + 1);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('kategori', kategori);
      formData.append('judul', judul.trim());
      formData.append('deskripsi', deskripsi.trim());
      if (latitude) formData.append('latitude', latitude);
      if (longitude) formData.append('longitude', longitude);
      if (foto) formData.append('foto', { uri: foto.uri, name: `foto-${Date.now()}.jpg`, type: 'image/jpeg' });
      await buatLaporanApi(formData);
      Alert.alert('Laporan Terkirim!', 'Laporan berhasil dikirim dan akan diproses oleh admin RW.', [
        { text: 'OK', onPress: () => router.replace('/(warga)/laporan-saya') },
      ]);
    } catch (e) {
      Alert.alert('Gagal', e.response?.data?.message || 'Gagal mengirim laporan');
    } finally { setLoading(false); }
  };

  return (
    <KeyboardAvoidingView style={s.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {/* Header */}
      <View style={[s.header, { paddingTop: insets.top + 8 }]}>
        <View style={s.headerTop}>
          <TouchableOpacity onPress={() => step === 1 ? router.back() : setStep(step - 1)} style={{ padding: 4 }}>
            <Ionicons name={step === 1 ? 'arrow-back' : 'chevron-back'} size={22} color={C.textMain} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Buat Laporan Baru</Text>
        </View>
        {/* Step indicator */}
        <View style={s.stepsRow}>
          {STEPS.map((label, i) => (
            <View key={label} style={s.stepItem}>
              <View style={[s.stepDot, {
                backgroundColor: i + 1 === step ? C.textMain : i + 1 < step ? C.primary : C.bgCardAlt,
                borderColor: i + 1 <= step ? C.primary : C.border,
              }]}>
                {i + 1 < step
                  ? <Ionicons name="checkmark" size={12} color={C.bg} />
                  : <Text style={[s.stepNum, { color: i + 1 === step ? C.bg : C.textMuted }]}>{i + 1}</Text>
                }
              </View>
              <Text style={[s.stepLabel, { color: i + 1 === step ? C.textMain : C.textMuted }]} numberOfLines={1}>{label}</Text>
            </View>
          ))}
          {/* Connector lines */}
          <View style={s.stepLine} />
        </View>
        <Text style={s.headerSub}>Langkah {step} dari 4 — {STEPS[step - 1]}</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        <View style={s.stepCard}>

          {/* ── STEP 1: KATEGORI ── */}
          {step === 1 && (
            <>
              <Text style={s.stepTitle}>Pilih Kategori Permasalahan</Text>
              <View style={s.kategoriGrid}>
                {KATEGORI_LIST.map((k) => (
                  <TouchableOpacity
                    key={k}
                    onPress={() => setKategori(k)}
                    style={[s.kategoriChip, kategori === k && s.kategoriChipActive]}
                  >
                    <Text style={[s.kategoriChipText, kategori === k && s.kategoriChipTextActive]}>{k}</Text>
                    {kategori === k && (
                      <View style={s.checkIcon}>
                        <Ionicons name="checkmark" size={10} color={C.bg} />
                      </View>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}

          {/* ── STEP 2: LOKASI ── */}
          {step === 2 && (
            <>
              <Text style={s.stepTitle}>Tentukan Lokasi Kejadian</Text>

              {/* Map preview */}
              <View style={s.mapWrap}>
                {latitude && longitude ? (
                  <View style={s.mapContainer}>
                    <MapView
                      ref={mapRef}
                      style={s.map}
                      initialRegion={{
                        latitude: Number(latitude),
                        longitude: Number(longitude),
                        latitudeDelta: 0.005,
                        longitudeDelta: 0.005,
                      }}
                      onPress={(e) => {
                        const { latitude: lat, longitude: lng } = e.nativeEvent.coordinate;
                        setLatitude(lat.toFixed(6));
                        setLongitude(lng.toFixed(6));
                      }}
                    >
                      <UrlTile
                        urlTemplate="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                        maximumZ={19}
                      />
                      <Marker
                        coordinate={{ latitude: Number(latitude), longitude: Number(longitude) }}
                        pinColor={C.primary}
                      />
                    </MapView>
                    <View style={s.mapTip}>
                      <Text style={s.mapTipText}>Ketuk pada peta untuk mengubah lokasi</Text>
                    </View>
                  </View>
                ) : (
                  <View style={s.mapEmpty}>
                    <Ionicons name="map-outline" size={48} color={C.textMuted} />
                    <Text style={s.mapEmptyText}>Ketuk tombol GPS untuk menandai lokasi</Text>
                  </View>
                )}

                {/* Coord badge overlay */}
                {latitude && longitude && (
                  <View style={s.mapCoordBadge}>
                    <Ionicons name="location" size={12} color={C.primary} />
                    <Text style={s.mapCoordText}>{Number(latitude).toFixed(4)}, {Number(longitude).toFixed(4)}</Text>
                  </View>
                )}
              </View>

              <TouchableOpacity onPress={getLocation} disabled={gettingLocation} style={s.gpsBtn}>
                {gettingLocation ? <ActivityIndicator size="small" color={C.bg} /> : (
                  <>
                    <Ionicons name="locate" size={18} color={C.bg} />
                    <Text style={s.gpsBtnText}>📍 Gunakan GPS Saya</Text>
                  </>
                )}
              </TouchableOpacity>

              <Text style={s.mapNote}>* Koordinat GPS akan dikirimkan ke tim respon lapangan untuk penanganan presisi.</Text>
            </>
          )}

          {/* ── STEP 3: DETAIL ── */}
          {step === 3 && (
            <>
              <Text style={s.stepTitle}>Detail & Lampiran</Text>

              <Text style={s.fieldLabel}>Judul Laporan</Text>
              <TextInput
                style={s.input}
                placeholder="Misal: Lampu Jalan RT 03 Mati"
                placeholderTextColor={C.textMuted}
                value={judul}
                onChangeText={setJudul}
              />

              <Text style={s.fieldLabel}>Deskripsi Lengkap</Text>
              <TextInput
                style={[s.input, s.inputMultiline]}
                placeholder="Ceritakan detail permasalahan..."
                placeholderTextColor={C.textMuted}
                value={deskripsi}
                onChangeText={setDeskripsi}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />

              <Text style={s.fieldLabel}>Lampiran Foto</Text>
              {foto ? (
                <View style={s.fotoPreviewWrap}>
                  <Image source={{ uri: foto.uri }} style={s.fotoPreview} resizeMode="cover" />
                  <TouchableOpacity onPress={() => setFoto(null)} style={s.fotoDeleteBtn}>
                    <Ionicons name="trash" size={16} color={C.white} />
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity onPress={showImagePicker} style={s.fotoUploadArea}>
                  <Ionicons name="camera-outline" size={32} color={C.textMuted} />
                  <Text style={s.fotoUploadText}>Klik untuk Unggah Foto</Text>
                </TouchableOpacity>
              )}
            </>
          )}

          {/* ── STEP 4: REVIEW ── */}
          {step === 4 && (
            <>
              <Text style={s.stepTitle}>Konfirmasi Laporan</Text>
              <View style={s.reviewCard}>
                <View style={s.reviewTop}>
                  <View style={{ flex: 1 }}>
                    <View style={s.reviewKategoriBadge}>
                      <Text style={s.reviewKategoriText}>{kategori}</Text>
                    </View>
                    <Text style={s.reviewJudul}>{judul}</Text>
                  </View>
                  {foto && (
                    <Image source={{ uri: foto.uri }} style={s.reviewFotoThumb} resizeMode="cover" />
                  )}
                </View>
                <Text style={s.reviewDesc} numberOfLines={3}>{deskripsi}</Text>
                {latitude && (
                  <View style={s.reviewMeta}>
                    <Ionicons name="location-outline" size={12} color={C.primary} />
                    <Text style={s.reviewMetaText}>{latitude}, {longitude}</Text>
                  </View>
                )}
              </View>

              <View style={s.warningBox}>
                <Ionicons name="alert-circle" size={18} color={C.warning} />
                <Text style={s.warningText}>
                  Pastikan data sudah benar. Laporan yang sudah dikirim akan masuk ke tahap verifikasi oleh Admin RW setempat.
                </Text>
              </View>
            </>
          )}

          {/* Action Buttons */}
          <View style={s.actionRow}>
            {step > 1 && (
              <TouchableOpacity onPress={() => setStep(step - 1)} style={s.backBtn}>
                <Ionicons name="chevron-back" size={18} color={C.textMuted} />
                <Text style={s.backBtnText}>Kembali</Text>
              </TouchableOpacity>
            )}
            {step === 4 ? (
              <TouchableOpacity onPress={handleSubmit} disabled={loading} style={[s.nextBtn, loading && s.btnDisabled]}>
                {loading ? <ActivityIndicator color={C.bg} size="small" /> : (
                  <>
                    <Text style={s.nextBtnText}>Kirim Laporan</Text>
                    <Ionicons name="send" size={16} color={C.bg} />
                  </>
                )}
              </TouchableOpacity>
            ) : (
              <TouchableOpacity onPress={handleNext} style={s.nextBtnDark}>
                <Text style={s.nextBtnDarkText}>Lanjutkan</Text>
                <Ionicons name="chevron-forward" size={16} color={C.bg} />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  header: { backgroundColor: C.bgCard, paddingHorizontal: 16, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: C.border },
  headerTop: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 },
  headerTitle: { color: C.white, fontSize: 17, fontWeight: '700', flex: 1 },
  headerSub: { color: C.textMuted, fontSize: 11, marginTop: 8, fontWeight: '500' },
  stepsRow: { flexDirection: 'row', alignItems: 'flex-start', position: 'relative' },
  stepItem: { flex: 1, alignItems: 'center', gap: 4 },
  stepDot: { width: 28, height: 28, borderRadius: 14, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  stepNum: { fontSize: 11, fontWeight: '700' },
  stepLabel: { fontSize: 10, fontWeight: '600', textAlign: 'center' },
  stepLine: { position: 'absolute', top: 13, left: '10%', right: '10%', height: 1, backgroundColor: C.border, zIndex: -1 },
  stepCard: { backgroundColor: C.bgCard, borderRadius: 24, borderWidth: 1, borderColor: C.border, padding: 20, minHeight: 400 },
  stepTitle: { color: C.white, fontSize: 17, fontWeight: '800', marginBottom: 20 },
  // Kategori
  kategoriGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  kategoriChip: { paddingHorizontal: 16, paddingVertical: 12, borderRadius: 14, borderWidth: 1.5, borderColor: C.border, backgroundColor: C.bgCardAlt, flexDirection: 'row', alignItems: 'center', gap: 6 },
  kategoriChipActive: { borderColor: C.primary, backgroundColor: C.primaryAlpha },
  kategoriChipText: { fontSize: 13, color: C.textMuted, fontWeight: '500' },
  kategoriChipTextActive: { color: C.primary, fontWeight: '700' },
  checkIcon: { width: 16, height: 16, borderRadius: 8, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' },
  // Lokasi
  mapWrap: { height: 200, borderRadius: 20, overflow: 'hidden', marginBottom: 14, borderWidth: 1, borderColor: C.border, position: 'relative' },
  mapContainer: { flex: 1, position: 'relative' },
  map: { width: '100%', height: '100%' },
  mapTip: { position: 'absolute', top: 10, left: 10, backgroundColor: 'rgba(26,26,46,0.8)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, borderWidth: 1, borderColor: C.border },
  mapTipText: { color: C.textSub, fontSize: 10, fontWeight: '700' },
  mapEmpty: { flex: 1, backgroundColor: C.bgCardAlt, alignItems: 'center', justifyContent: 'center', gap: 8 },
  mapEmptyText: { color: C.textMuted, fontSize: 13 },
  mapCoordBadge: { position: 'absolute', bottom: 10, alignSelf: 'center', left: '15%', right: '15%', backgroundColor: 'rgba(15,17,23,0.85)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, borderWidth: 1, borderColor: C.primary + '40' },
  mapCoordText: { color: C.primary, fontSize: 11, fontWeight: '700' },
  gpsBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: C.primary, borderRadius: 12, paddingVertical: 14, marginBottom: 10 },
  gpsBtnText: { color: C.bg, fontWeight: '700', fontSize: 14 },
  mapNote: { color: C.textMuted, fontSize: 11, fontStyle: 'italic', textAlign: 'center', marginTop: 4 },
  // Detail
  fieldLabel: { color: C.textMuted, fontSize: 10, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 8, marginTop: 4 },
  input: { backgroundColor: C.bgCardAlt, borderWidth: 1, borderColor: C.border, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, color: C.textMain, fontSize: 14, marginBottom: 16 },
  inputMultiline: { minHeight: 100, textAlignVertical: 'top' },
  fotoUploadArea: { height: 140, backgroundColor: C.bgCardAlt, borderWidth: 2, borderColor: C.border, borderStyle: 'dashed', borderRadius: 16, alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 8 },
  fotoUploadText: { color: C.textMuted, fontSize: 13, fontWeight: '500' },
  fotoPreviewWrap: { position: 'relative', height: 180, borderRadius: 16, overflow: 'hidden', marginBottom: 8 },
  fotoPreview: { width: '100%', height: '100%' },
  fotoDeleteBtn: { position: 'absolute', top: 10, right: 10, width: 32, height: 32, borderRadius: 16, backgroundColor: '#EF4444', alignItems: 'center', justifyContent: 'center' },
  // Review
  reviewCard: { backgroundColor: C.bgCardAlt, borderRadius: 16, borderWidth: 1, borderColor: C.border, padding: 16, marginBottom: 16 },
  reviewTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 10 },
  reviewKategoriBadge: { backgroundColor: C.primaryAlpha, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, alignSelf: 'flex-start', marginBottom: 6 },
  reviewKategoriText: { color: C.primary, fontSize: 9, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5 },
  reviewJudul: { color: C.white, fontSize: 16, fontWeight: '800' },
  reviewFotoThumb: { width: 52, height: 52, borderRadius: 10 },
  reviewDesc: { color: C.textMuted, fontSize: 13, lineHeight: 18, fontStyle: 'italic', marginBottom: 10 },
  reviewMeta: { flexDirection: 'row', alignItems: 'center', gap: 6, borderTopWidth: 1, borderTopColor: C.border, paddingTop: 10 },
  reviewMetaText: { color: C.textMuted, fontSize: 11, fontWeight: '600' },
  warningBox: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, backgroundColor: 'rgba(245,158,11,0.1)', borderWidth: 1, borderColor: 'rgba(245,158,11,0.3)', borderRadius: 12, padding: 14 },
  warningText: { flex: 1, color: C.warning, fontSize: 12, lineHeight: 17, fontWeight: '500' },
  // Actions
  actionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 24, borderTopWidth: 1, borderTopColor: C.border, paddingTop: 20 },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 16, paddingVertical: 10 },
  backBtnText: { color: C.textMuted, fontSize: 14, fontWeight: '700' },
  nextBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: C.primary, borderRadius: 12, paddingVertical: 14, marginLeft: 12 },
  nextBtnText: { color: C.bg, fontWeight: '800', fontSize: 14 },
  nextBtnDark: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: C.textMain, borderRadius: 12, paddingVertical: 14, marginLeft: 12 },
  nextBtnDarkText: { color: C.bg, fontWeight: '800', fontSize: 14 },
  btnDisabled: { opacity: 0.6 },
});
