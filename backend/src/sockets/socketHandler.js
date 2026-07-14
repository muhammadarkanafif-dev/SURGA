const jwt = require('jsonwebtoken');

/**
 * Socket.IO Server Event Handler
 */
const socketHandler = (io) => {
  io.on('connection', (socket) => {
    console.log(`Socket.IO Server: Client terhubung [ID: ${socket.id}]`);

    // Tambahan: Join user-specific room jika token disediakan
    const token = socket.handshake.auth?.token;
    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super_secret_surga_suarawarga_key_2026');
        const userId = decoded.id;
        socket.join(`user_${userId}`);
        console.log(`Socket ID ${socket.id} bergabung ke room privat: user_${userId}`);
      } catch (err) {
        console.log('Socket JWT Verification Failed:', err.message);
      }
    }

    // Bergabung ke room spesifik laporan (untuk real-time update komentar per aduan)
    socket.on('join_report', (reportId) => {
      socket.join(`report_${reportId}`);
      console.log(`Socket ID ${socket.id} bergabung ke room: report_${reportId}`);
    });

    // Meninggalkan room spesifik laporan
    socket.on('leave_report', (reportId) => {
      socket.leave(`report_${reportId}`);
      console.log(`Socket ID ${socket.id} meninggalkan room: report_${reportId}`);
    });

    // Menangani pengiriman komentar baru secara real-time
    socket.on('send_comment', (data) => {
      const { reportId, comment } = data;
      // Broadcast komentar ke semua user di room laporan tersebut, kecuali pengirim
      socket.to(`report_${reportId}`).emit('receive_comment', comment);
      console.log(`Komentar baru di report_${reportId} didistribusikan secara realtime.`);
    });

    // Menangani pembaruan tahapan status aduan secara real-time
    socket.on('update_status', (data) => {
      const { reportId, status } = data;
      // Broadcast status update ke semua warga
      io.emit('status_updated', { reportId, status });
      console.log(`Update status report #${reportId} menjadi ${status} dibroadcast.`);
    });

    socket.on('disconnect', () => {
      console.log(`Socket.IO Server: Client terputus [ID: ${socket.id}]`);
    });
  });
};

module.exports = socketHandler;
