import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  resolve: {
    alias: [
      { find: 'motion/react', replacement: 'framer-motion' }
    ]
  },

  plugins: [
    react(),
    // Bundle analyzer - uncomment when needed for analysis
    // process.env.ANALYZE && visualizer({
    //   filename: 'dist/bundle-analysis.html',
    //   open: true,
    //   gzipSize: true,
    //   brotliSize: true,
    // })
  ],

  build: {
    sourcemap: false,

    rollupOptions: {
      output: {
        manualChunks: {
          // Vendor chunks
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'ui-vendor': ['lucide-react', 'clsx', 'tailwind-merge'],

          // Heavy libraries
          '3d-graphics': ['three', 'vanta'],
          'animations': ['gsap', 'framer-motion'],

          // Markdown and syntax highlighting
          'markdown': ['react-markdown', 'react-syntax-highlighter', 'remark-gfm'],

          // HTTP client
          'http-client': ['axios'],
        },

        chunkFileNames: 'assets/[name]-[hash].js',
        entryFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash].[ext]'
      }
    },

    minify: 'esbuild',
    target: 'esnext',
    cssCodeSplit: true,
    reportCompressedSize: false,
    chunkSizeWarningLimit: 1000,
  },

  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
    hmr: true
  },

  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-router-dom',
      'axios',
      'lucide-react',
      'three',
      'gsap',
      'framer-motion'
    ],
    exclude: ['vanta']
  },

  preview: {
    port: 4173,
    strictPort: true,
  }
})
