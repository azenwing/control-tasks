import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// A versão vem da build do GitHub (VERSION=0.1.N em .github/workflows/apk.yml); no computador vale "dev".
export default defineConfig({
  plugins: [react()],
  define: { __APP_VERSION__: JSON.stringify(process.env.VERSION ?? "dev") },
  build: { outDir: "dist" },
});
