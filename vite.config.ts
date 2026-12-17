import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import tailwindcss from "@tailwindcss/vite";

const NO_API_BASE =
  "VITE_API_BASE_URL is blank, so the receipt check at /check cannot reach the backend.";

// https://vite.dev/config/
export default defineConfig(({ command, mode }) => {
  // Netlify sets NETLIFY=true on its builds: a missing setting there is a broken
  // release, not a local build without a backend.
  if (command === "build" && !loadEnv(mode, process.cwd(), "VITE_").VITE_API_BASE_URL) {
    if (process.env.NETLIFY) throw new Error(`${NO_API_BASE} Set it in Netlify.`);
    console.warn(`\n\x1b[33m⚠ ${NO_API_BASE}\x1b[0m\n`);
  }
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    server: {
      host: true,
      allowedHosts: [
        "localhost",
        "127.0.0.1",
        "fbe654b294c4.ngrok-free.app",
      ],
    },
  };
});
