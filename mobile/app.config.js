const appJson = require('./app.json');

module.exports = () => ({
  expo: {
    ...appJson.expo,
    updates: {
      enabled: false,
    },
    extra: {
      apiUrl: process.env.EXPO_PUBLIC_API_URL,
      socketUrl: process.env.EXPO_PUBLIC_SOCKET_URL,
      uploadsUrl: process.env.EXPO_PUBLIC_UPLOADS_URL,
    },
  },
});
