import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.healthpulse.app',
  appName: 'HealthPulse AI',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    cleartext: true
  },
  plugins: {
    CapacitorHttp: {
      // Keep disabled so WebView uses standard CORS/XHR required by Google Identity Services & Leaflet
      enabled: false
    }
  }
};

export default config;
