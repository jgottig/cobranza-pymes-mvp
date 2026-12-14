import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' para que el build funcione desde cualquier carpeta (por ejemplo, una vista previa estática)
export default defineConfig({
  plugins: [react()],
  base: './',
})
