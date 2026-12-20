import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()], // turn on React and Tailwind
  server: {
    // Any request starting with /api is forwarded to FastAPI,
    // so we avoid CORS errors without touching the backend.
    proxy: { "/api": "http://127.0.0.1:8000" },
  },
});
