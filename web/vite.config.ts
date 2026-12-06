import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Porta fixa: a API só libera CORS para http://localhost:5173 (ver CORS_ALLOWED_ORIGINS no Django).
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true },
  preview: { port: 5173, strictPort: true },
});
