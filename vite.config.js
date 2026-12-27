import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

// On this computer the server runs beside the website. Online, vercel.json does this job.
const backend = process.env.BACKEND || "http://localhost:3000"
const proxy = { "/api": backend, "/socket.io": { target: backend, ws: true } }

export default defineConfig({
  plugins: [react()],
  server: { proxy },
  preview: { proxy },
})
