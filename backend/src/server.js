const express = require('express');
const cors = require('cors');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');
require('dotenv').config();

// Imports internal
const db = require('./config/db');
const socketHandler = require('./sockets/socketHandler');
const errorHandler = require('./middlewares/errorHandler');
const { sendSuccess, sendError } = require('./utils/responseHelper');

// Express App Initialization
const app = express();
const server = http.createServer(app);

const parseCorsOrigins = () => {
  const raw = process.env.CLIENT_URL || 'http://localhost:3000';
  return raw.split(',').map((o) => o.trim()).filter(Boolean);
};

const corsOrigins = parseCorsOrigins();

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps or curl)
    if (!origin) return callback(null, true);

    if (corsOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
};

// Socket.IO Server Setup
const io = new Server(server, {
  cors: {
    ...corsOptions,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  },
});

// Store io in app locals for access in controllers
app.locals.io = io;

// Middleware Global
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Folder static untuk upload lampiran foto via Multer
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
const authRoutes = require('./routes/auth');
const laporanRoutes = require('./routes/laporan');
const settingsRoutes = require('./routes/settings');
const auditRoutes = require('./routes/audit');
const notificationRoutes = require('./routes/notifikasi');
const superAdminRoutes = require('./routes/superAdmin');
const wilayahRoutes = require('./routes/wilayah');

// ========================================================
// ROUTE UTAMA API
// ========================================================
app.get('/api/health', async (req, res) => {
  try {
    await db.execute('SELECT 1');
    return sendSuccess(res, 'Sistem SURGA API terhubung dan berjalan dengan normal!', {
      uptime: process.uptime(),
      timestamp: Date.now(),
      database: 'connected',
    });
  } catch (error) {
    return sendError(
      res,
      'API berjalan tapi database tidak terhubung. Nyalakan MySQL di Laragon lalu restart backend.',
      503
    );
  }
});

// App Routes
app.use('/api/auth', authRoutes);
app.use('/api/laporan', laporanRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/audit', auditRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/superadmin', superAdminRoutes);
app.use('/api/wilayah', wilayahRoutes);

// Bind Socket.IO Handlers
socketHandler(io);

// Global Error Handler Middleware
app.use(errorHandler);

// Listen Port Server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`🚀 SURGA API Server berjalan di port: ${PORT}`);
  console.log(`🔗 API Health Check: http://localhost:${PORT}/api/health`);
  console.log(`====================================================`);
});

