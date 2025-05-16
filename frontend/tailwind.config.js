/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                dark: {
                    DEFAULT: '#0e0e10',
                    lighter: '#1a1a1d',
                },
                neon: {
                    green: '#00ff9d',
                    red: '#ff3d3d',
                }
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', 'sans-serif'],
            },
            backdropBlur: {
                xs: '2px',
            },
            boxShadow: {
                'neon-green': '0 0 10px #00ff9d, 0 0 20px rgba(0, 255, 157, 0.3)',
                'neon-red': '0 0 10px #ff3d3d, 0 0 20px rgba(255, 61, 61, 0.3)',
            },
        },
    },
    plugins: [],
} 