const UPLOADS_BASE =
  process.env.EXPO_PUBLIC_UPLOADS_URL || 'http://192.168.1.100:5002/uploads';

export const getUploadUrl = (filename) => {
  if (!filename) return null;
  return `${UPLOADS_BASE}/${filename}`;
};

export default getUploadUrl;
