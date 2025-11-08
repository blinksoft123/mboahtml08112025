import { defineConfig, loadEnv } from 'vite';
import { resolve } from 'path';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  
  return {
    root: 'public',
    publicDir: '../assets',
    
    server: {
      port: parseInt(env.PORT) || 5500,
      open: true,
      host: true
    },
    
    build: {
      outDir: '../dist',
      emptyOutDir: true,
      rollupOptions: {
        input: {
          main: resolve(__dirname, 'public/index.html'),
          home: resolve(__dirname, 'public/home.html'),
          login: resolve(__dirname, 'public/login.html'),
          register: resolve(__dirname, 'public/register.html'),
          dashboard: resolve(__dirname, 'public/dashboard.html'),
          listings: resolve(__dirname, 'public/listings.html'),
          adDetail: resolve(__dirname, 'public/ad-detail.html'),
          publishAd: resolve(__dirname, 'public/publish-ad.html'),
          mesAnnonces: resolve(__dirname, 'public/mes-annonces.html'),
          mesFavoris: resolve(__dirname, 'public/mes-favoris.html'),
          mesAvis: resolve(__dirname, 'public/mes-avis.html'),
          messaging: resolve(__dirname, 'public/messaging.html'),
          profile: resolve(__dirname, 'public/profile.html'),
          parametres: resolve(__dirname, 'public/parametres.html')
        }
      }
    },
    
    define: {
      'import.meta.env.VITE_SUPABASE_URL': JSON.stringify(env.VITE_SUPABASE_URL),
      'import.meta.env.VITE_SUPABASE_ANON_KEY': JSON.stringify(env.VITE_SUPABASE_ANON_KEY)
    },
    
    resolve: {
      alias: {
        '@': resolve(__dirname, './src'),
        '@lib': resolve(__dirname, './src/lib'),
        '@components': resolve(__dirname, './src/components'),
        '@utils': resolve(__dirname, './src/utils'),
        '@config': resolve(__dirname, './src/config')
      }
    }
  };
});
