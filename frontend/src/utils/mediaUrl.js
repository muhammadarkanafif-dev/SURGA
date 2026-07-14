const UPLOADS_BASE =
  import.meta.env.VITE_UPLOADS_URL || 'http://localhost:5002/uploads';

export const getUploadUrl = (filename) => {
  if (!filename) return null;
  return `${UPLOADS_BASE}/${filename}`;
};

export default getUploadUrl;
