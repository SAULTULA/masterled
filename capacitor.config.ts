import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'ar.com.ksmservicios.zerocaos',
  appName: 'ZeroCaos Panel',
  webDir: 'dist',
  server: {
    url: 'https://zerocaos.ksmservicios.com.ar/admin',
    androidScheme: 'https',
  },
};

export default config;
