import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Vite dev proxy: frontend calls /api/* and Vite forwards to your Express API on :3000.
// This means NO CORS setup needed, and one place to change when you deploy.
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    proxy: {
      "/api": {
        target: "http://localhost:3000",
        changeOrigin: true,
        // cookies (httpOnly session) pass through the proxy automatically
      },
    },
  },
});
