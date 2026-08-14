import { build } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const rootDir = resolve(__dirname, '..');
const distDir = resolve(rootDir, 'dist');

async function buildExtension() {
  console.log('🚀 Starting Chrome Extension Multi-Bundle Build...');

  // 1. Build Popup (HTML App without modulePreload links or chunk splitting)
  console.log('📦 Building Popup HTML...');
  await build({
    root: rootDir,
    configFile: false,
    plugins: [react()],
    resolve: {
      alias: { '@': resolve(rootDir, 'src') }
    },
    build: {
      outDir: distDir,
      emptyOutDir: true,
      modulePreload: false,
      rollupOptions: {
        input: {
          popup: resolve(rootDir, 'src/popup/index.html')
        },
        output: {
          inlineDynamicImports: true,
          entryFileNames: 'assets/popup.js',
          assetFileNames: 'assets/popup.[ext]'
        }
      }
    }
  });

  // 2. Build Content Script as standalone IIFE (No code splitting)
  console.log('📦 Building Content Script (Standalone IIFE)...');
  await build({
    root: rootDir,
    configFile: false,
    plugins: [react()],
    define: {
      'process.env.NODE_ENV': JSON.stringify('production')
    },
    resolve: {
      alias: { '@': resolve(rootDir, 'src') }
    },
    build: {
      outDir: distDir,
      emptyOutDir: false,
      modulePreload: false,
      lib: {
        entry: resolve(rootDir, 'src/content/contentScript.ts'),
        name: 'PSAnalyzerContentScript',
        formats: ['iife'],
        fileName: () => 'src/content/contentScript.js'
      }
    }
  });

  // 3. Build Service Worker as standalone ESM (No code splitting)
  console.log('📦 Building Service Worker (Standalone ESM)...');
  await build({
    root: rootDir,
    configFile: false,
    plugins: [react()],
    define: {
      'process.env.NODE_ENV': JSON.stringify('production')
    },
    resolve: {
      alias: { '@': resolve(rootDir, 'src') }
    },
    build: {
      outDir: distDir,
      emptyOutDir: false,
      modulePreload: false,
      lib: {
        entry: resolve(rootDir, 'src/background/serviceWorker.ts'),
        name: 'PSAnalyzerServiceWorker',
        formats: ['es'],
        fileName: () => 'src/background/serviceWorker.js'
      }
    }
  });

  // 4. Copy manifest.json and icons to dist
  console.log('📋 Copying Manifest V3 and Icons...');
  const manifestSrc = resolve(rootDir, 'manifest.json');
  const manifestDest = resolve(distDir, 'manifest.json');
  if (fs.existsSync(manifestSrc)) {
    fs.copyFileSync(manifestSrc, manifestDest);
  }

  const iconsSrc = resolve(rootDir, 'public/icons');
  const iconsDest = resolve(distDir, 'public/icons');
  if (fs.existsSync(iconsSrc)) {
    if (!fs.existsSync(iconsDest)) {
      fs.mkdirSync(iconsDest, { recursive: true });
    }
    const files = fs.readdirSync(iconsSrc);
    for (const file of files) {
      fs.copyFileSync(resolve(iconsSrc, file), resolve(iconsDest, file));
    }
  }

  console.log('✨ Build completed successfully! Extension ready in dist/');
}

buildExtension().catch(err => {
  console.error('❌ Build failed:', err);
  process.exit(1);
});
