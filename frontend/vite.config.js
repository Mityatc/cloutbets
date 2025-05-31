import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'
import { nodePolyfills } from 'vite-plugin-node-polyfills'

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [
        react(),
        nodePolyfills({
            include: ['crypto', 'stream', 'util', 'buffer', 'process'],
            globals: {
                Buffer: true,
                global: true,
                process: true,
            },
        }),
    ],
    resolve: {
        alias: {
            '@cardinal/token-manager': resolve(__dirname, 'node_modules/@cardinal/token-manager/dist/cjs/index.js'),
            '@cardinal/common': resolve(__dirname, 'node_modules/@cardinal/common/dist/cjs/index.js'),
        }
    },
    define: {
        'process.env': {},
        global: 'globalThis'
    },
    optimizeDeps: {
        esbuildOptions: {
            define: {
                global: 'globalThis'
            }
        }
    },
    build: {
        rollupOptions: {
            onwarn(warning, warn) {
                if (warning.code === 'CIRCULAR_DEPENDENCY') return;
                warn(warning);
            },
            external: [], // Empty array to avoid conflicts
            output: {
                manualChunks: {
                    'cardinal-token-manager': ['@cardinal/token-manager'],
                    'cardinal-common': ['@cardinal/common']
                }
            }
        }
    }
}) 