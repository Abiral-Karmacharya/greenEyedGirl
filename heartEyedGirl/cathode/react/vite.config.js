import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5000,
    host: true,

    // Uncomment `host` and `allowedHosts` if you want to reach the dev server
    // through a hostname from /etc/hosts (useful for Burp, which bypasses the
    // proxy for literal "localhost").
    //
    // host: true,
    // allowedHosts: ["heartlab.local"],

    proxy: {
      // Anything the frontend requests under /api is forwarded to the Node API.
      // This avoids CORS entirely — the browser only ever talks to port 5000.
      "/api": {
        target: "http://localhost:3000",
        changeOrigin: true,

        // Your Express routes are mounted somewhere in app.js. Two cases:
        //
        //   app.use("/api", authRoutes)  ->  leave the line below commented.
        //     /api/login  ->  localhost:3000/api/login
        //
        //   app.use("/", authRoutes)     ->  uncomment the line below.
        //     /api/login  ->  localhost:3000/login
        //
        // rewrite: (p) => p.replace(/^\/api/, ""),
      },
    },
  },
});
