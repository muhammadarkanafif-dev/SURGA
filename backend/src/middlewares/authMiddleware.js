const jwt = require('jsonwebtoken');
const { sendError } = require('../utils/responseHelper');
require('dotenv').config();

// Middleware verifikasi JWT Token
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return sendError(res, 'Akses ditolak. Token tidak disediakan!', 401);
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super_secret_surga_suarawarga_key_2026');
    req.user = decoded;
    next();
  } catch (error) {
    return sendError(res, 'Token tidak valid atau telah kedaluwarsa!', 401);
  }
};

// Middleware proteksi role-based access control
const restrictTo = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return sendError(res, 'Anda tidak memiliki hak akses untuk tindakan ini!', 403);
    }
    next();
  };
};

module.exports = {
  verifyToken,
  restrictTo,
};
