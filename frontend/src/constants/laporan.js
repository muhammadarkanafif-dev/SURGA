export const STATUS_CONFIG = {
  menunggu: {
    label: 'Menunggu',
    emoji: '⏳',
    color: 'amber',
    bg: 'bg-amber-500/10',
    text: 'text-amber-600',
    border: 'border-amber-500/20',
    badge: '⏳ Menunggu'
  },
  diproses: {
    label: 'Diproses',
    emoji: '🔄',
    color: 'blue',
    bg: 'bg-blue-500/10',
    text: 'text-blue-600',
    border: 'border-blue-500/20',
    badge: '🔄 Diproses'
  },
  selesai: {
    label: 'Selesai',
    emoji: '✅',
    color: 'emerald',
    bg: 'bg-emerald-500/10',
    text: 'text-emerald-600',
    border: 'border-emerald-500/20',
    badge: '✅ Selesai'
  },
  ditolak: {
    label: 'Ditolak',
    emoji: '❌',
    color: 'red',
    bg: 'bg-red-500/10',
    text: 'text-red-600',
    border: 'border-red-500/20',
    badge: '❌ Ditolak'
  },
  hoax: {
    label: 'Hoax',
    emoji: '⚠️',
    color: 'purple',
    bg: 'bg-purple-500/10',
    text: 'text-purple-600',
    border: 'border-purple-500/20',
    badge: '⚠️ Hoax'
  }
};

export const getStatusConfig = (status) => STATUS_CONFIG[status] || STATUS_CONFIG.menunggu;

export const KATEGORI_UI = [
  { id: 'Kebersihan', label: 'Kebersihan', icon: '🧹' },
  { id: 'Keamanan', label: 'Keamanan', icon: '🛡️' },
  { id: 'Infrastruktur', label: 'Infrastruktur', icon: '🏗️' },
  { id: 'Sampah', label: 'Sampah', icon: '🗑️' },
  { id: 'Lampu Jalan', label: 'Lampu Jalan', icon: '💡' },
  { id: 'Drainase', label: 'Drainase', icon: '💧' },
  { id: 'Fasilitas Umum', label: 'Fasilitas Umum', icon: '🏢' },
  { id: 'Parkir Liar', label: 'Parkir Liar', icon: '🚗' },
  { id: 'Gangguan Ketertiban', label: 'Ketertiban', icon: '🚫' },
  { id: 'Lainnya', label: 'Lainnya', icon: '📝' }
];
