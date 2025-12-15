import { defineConfig } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import wasm from 'vite-plugin-wasm';
import topLevelAwait from 'vite-plugin-top-level-await';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Derive from project folder
const projectFolder = path.basename(__dirname);
const privateStateStoreName = `${projectFolder}-state`;
const privateStateId = projectFolder
  .split('-')
  .map((word, index) => 
    index === 0 ? word : word.charAt(0).toUpperCase() + word.slice(1)
  )
  .join('') + 'State';

// Read deployment.json if it exists
let contractAddress = '';
const deploymentPath = path.join(__dirname, 'deployment.json');
if (fs.existsSync(deploymentPath)) {
  const deployment = JSON.parse(fs.readFileSync(deploymentPath, 'utf-8'));
  contractAddress = deployment.contractAddress || '';
}

export default defineConfig({
  root: './public',
  base: '/',
  define: {
    __PRIVATE_STATE_STORE_NAME__: JSON.stringify(privateStateStoreName),
    __PRIVATE_STATE_ID__: JSON.stringify(privateStateId),
    __CONTRACT_ADDRESS__: JSON.stringify(contractAddress)
  },
  plugins: [
    wasm(),
    topLevelAwait()
  ],
  build: {
    outDir: '../dist/public',
    emptyOutDir: true,
    target: 'esnext',
    rollupOptions: {
      input: {
        app: path.resolve(__dirname, 'public/js/app')
      },
      output: {
        entryFileNames: 'js/[name].js',
        chunkFileNames: 'js/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]'
      }
      // REMOVED: external packages - allow Vite to bundle Midnight packages
    }
  },
  server: {
    port: 5173,
    cors: true,
    fs: {
      allow: ['..']
    }
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './public')
    }
  },
  optimizeDeps: {
    exclude: [
      '@midnight-ntwrk/compact-runtime'
    ]
  },
  esbuild: {
    target: 'esnext'
  },
  worker: {
    format: 'es',
    plugins: () => [wasm(), topLevelAwait()]
  }
});