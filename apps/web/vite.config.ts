import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // react-draggable (used by react-grid-layout for drag + resize) reads
  // `process.env.DRAGGABLE_DEBUG` inside its drag handlers; without `process`
  // in the browser that throws "process is not defined" and aborts every
  // drag/resize. Define it away so the handlers run.
  define: {
    'process.env.DRAGGABLE_DEBUG': 'false',
  },
  build: {
    rollupOptions: {
      output: {
        // Split heavy third-party libs into their own long-lived chunks so the
        // app shell stays small and vendor code caches across deploys.
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined
          if (id.includes('@supabase')) return 'supabase'
          if (
            id.includes('@tiptap') ||
            id.includes('prosemirror') ||
            id.includes('orderedmap') ||
            id.includes('lowlight') ||
            id.includes('highlight.js')
          ) {
            return 'editor'
          }
          if (
            id.includes('react-grid-layout') ||
            id.includes('react-resizable') ||
            id.includes('resize-observer')
          ) {
            return 'grid'
          }
          if (id.includes('framer-motion') || id.includes('/motion/')) return 'motion'
          if (id.includes('@tanstack')) return 'query'
          if (id.includes('react-router') || id.includes('/cookie')) return 'router'
          return 'vendor'
        },
      },
    },
  },
})
