/** @type {import('tailwindcss').Config} */
export default {
    darkMode: 'class',
    content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
    theme: {
        extend: {
            colors: {
                brand: {
                    news: '#3B82F6', // Blue-500
                    ref: '#10B981',  // Emerald-500
                    howto: '#F59E0B', // Amber-500
                    analysis: '#8B5CF6', // Violet-500
                },
                slate: {
                    850: '#1e293b', // Custom darker slate
                    900: '#0f172a',
                    950: '#020617',
                },
            },
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
                serif: ['Merriweather', 'serif'],
                mono: ['Roboto Mono', 'monospace'],
            },
        },
    },
    plugins: [
        require('@tailwindcss/typography'),
    ],
}
