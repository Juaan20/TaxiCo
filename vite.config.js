import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Rutas relativas: la web funciona en cualquier carpeta del servidor
  base: "./",
  // La página #/agentes habla con el servidor de agente-reservas (uv run servidor.py)
  server: {
    proxy: { "/api": { target: "http://127.0.0.1:8000", rewrite: (ruta) => ruta.replace(/^\/api/, "") } },
  },
});
