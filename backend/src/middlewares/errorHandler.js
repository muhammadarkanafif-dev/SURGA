const { sendError } = require('../utils/responseHelper');

/**
 * Global Error Handler Middleware
 */
const errorHandler = (err, req, res, next) => {
  console.error('SERVER ERROR LOG:', err);

  if (err.code === 'LIMIT_FILE_SIZE') {
    return sendError(res, 'Ukuran file terlalu besar. Maksimal 5MB.', 400);
  }
  if (err.message === 'Hanya file gambar yang diizinkan!') {
    return sendError(res, err.message, 400);
  }

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Terjadi kesalahan internal pada server';
  const errors = process.env.NODE_ENV === 'development' ? err.stack : null;

  return sendError(res, message, statusCode, errors);
};

module.exports = errorHandler;
