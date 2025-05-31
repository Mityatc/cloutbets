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
        }
    },
    define: {
        'process.env': {},
        global: 'globalThis',
    },
    optimizeDeps: {
        esbuildOptions: {
            define: {
                global: 'globalThis'
            }
        }
    },
    build: {
        target: 'es2020',
        rollupOptions: {
            external: ['crypto', 'stream', 'path', 'util', 'fs', 'os', 'events'],
            output: {
                manualChunks: {
                    'cardinal-token-manager': ['@cardinal/token-manager'],
                    'cardinal-common': ['@cardinal/common']
                }
            }
        }
    }
}) 