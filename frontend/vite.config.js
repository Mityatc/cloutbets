import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [
        react(),
    ],
    resolve: {
        alias: {
            '@cardinal/token-manager': resolve(__dirname, 'node_modules/@cardinal/token-manager/dist/cjs/index.js'),
            '@cardinal/common': resolve(__dirname, 'node_modules/@cardinal/common/dist/cjs/index.js'),
            'crypto': 'crypto-browserify',
            'stream': 'stream-browserify',
            'util': 'util',
            'buffer': 'buffer',
            'process': 'process/browser',
        }
    },
    define: {
        'process.env': {},
        global: 'globalThis',
        'process': 'process',
    },
    optimizeDeps: {
        include: ['buffer', 'process'],
        esbuildOptions: {
            define: {
                global: 'globalThis'
            }
        }
    },
    build: {
        target: 'es2020',
        rollupOptions: {
            plugins: [],
            output: {
                manualChunks: {
                    'cardinal-token-manager': ['@cardinal/token-manager'],
                    'cardinal-common': ['@cardinal/common']
                }
            }
        }
    }
}) 