







module.exports = ({ config }) => {
  const apiKey = process.env.GOOGLE_MAPS_ANDROID_API_KEY;

  return {
    ...config,
    plugins: [
      ...(config.plugins ?? []),
      'expo-dev-client',
      ['react-native-maps', { androidGoogleMapsApiKey: apiKey }],
    ],
    extra: {
      ...config.extra,
      
      googleMapsConfigured: Boolean(apiKey),
    },
  };
};
