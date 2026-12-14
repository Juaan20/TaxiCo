import { useEffect, useState } from "react";

// Enrutado mínimo con el hash, sin dependencias:
//   #/equipo/unai  -> ficha de una persona
//   #servicios     -> página principal, desplazada a esa sección
//   (vacío)        -> página principal
function leerRuta() {
  const hash = decodeURIComponent(window.location.hash);
  const ficha = hash.match(/^#\/equipo\/([\w-]+)/);
  if (ficha) return { pagina: "ficha", id: ficha[1], seccion: null };
  if (hash === "#/agentes") return { pagina: "agentes", id: null, seccion: null };
  return { pagina: "inicio", id: null, seccion: hash.startsWith("#") && hash.length > 1 ? hash.slice(1) : null };
}

export default function useRuta() {
  const [ruta, setRuta] = useState(leerRuta);

  useEffect(() => {
    const alCambiar = () => setRuta(leerRuta());
    window.addEventListener("hashchange", alCambiar);
    return () => window.removeEventListener("hashchange", alCambiar);
  }, []);

  return ruta;
}
