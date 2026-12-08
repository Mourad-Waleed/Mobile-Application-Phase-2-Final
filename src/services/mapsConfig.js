import Constants from 'expo-constants';




export function isGoogleMapsConfigured() {
  return Boolean(Constants.expoConfig?.extra?.googleMapsConfigured);
}

let mapsModule;



export function loadMapsModule() {
  if (mapsModule === undefined) {
    try {
      
      mapsModule = require('react-native-maps');
    } catch {
      mapsModule = null;
    }
  }
  return mapsModule;
}
