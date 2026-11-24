import { useEffect, useState } from "react";

// Devuelve el id de la sección que ocupa el centro de la pantalla.
// Sirve para que la píldora del menú marque dónde estás.
export default function useSeccionActiva(ids, activo = true) {
  const [actual, setActual] = useState(null);

  useEffect(() => {
    if (!activo) {
      setActual(null);
      return;
    }
    const secciones = ids.map((id) => document.getElementById(id)).filter(Boolean);
    if (!secciones.length) return;

    const visibles = new Set();
    const observador = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((e) => (e.isIntersecting ? visibles.add(e.target.id) : visibles.delete(e.target.id)));
        // La primera de la lista que esté en la franja central
        setActual(ids.find((id) => visibles.has(id)) ?? null);
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    secciones.forEach((s) => observador.observe(s));
    return () => observador.disconnect();
  }, [ids, activo]);

  return actual;
}
