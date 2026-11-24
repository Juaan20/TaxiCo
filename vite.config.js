import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Rutas relativas: la web funciona en cualquier carpeta del servidor
  base: "./",
});
