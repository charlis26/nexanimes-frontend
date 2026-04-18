import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({

  plugins: [
    react()
  ],

  server: {

    // Permite acesso externo
    host: true,

    // Porta padrão
    port: 5173,

    // Permite Cloudflare Tunnel
    allowedHosts: [
      ".trycloudflare.com"
    ]
  },

  preview: {

    // Para rodar build local
    host: true,
    port: 4173
  }

})