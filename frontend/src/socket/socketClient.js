import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5002';

// Inisialisasi socket dengan opsi auto-connect dinonaktifkan secara default 
// agar koneksi dapat dibuka secara manual setelah login berhasil jika diinginkan.
export const socket = io(SOCKET_URL, {
  autoConnect: false,
  reconnectionAttempts: 5,
  reconnectionDelay: 2000,
});

export const connectSocket = (token) => {
  if (token) socket.auth = { token };
  if (socket.connected) {
    socket.disconnect();
  }
  socket.connect();
};

export const disconnectSocket = () => {
  if (socket.connected) {
    socket.disconnect();
    console.log('Socket.IO Client: Koneksi terputus.');
  }
};

export default socket;
