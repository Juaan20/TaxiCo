import { useEffect, useRef } from "react";

/*
  Muestra y oculta el elemento según entra o sale de la pantalla,
  en los dos sentidos del scroll:
  - Entra (se ve al menos un 15 %): clase "visible".
  - Sale del todo: se quita "visible" y se apunta por qué lado salió
    (data-lado="arriba" | "abajo"), para que al volver entre por ese lado.
  Mostrar al 15 % y ocultar al 0 % evita parpadeos en el borde.
  La animación está en el CSS (.aparece). Con movimiento reducido
  el elemento se muestra siempre, sin animar.
*/
const UMBRAL_VISIBLE = 0.15;

export default function useReveal() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reducir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducir || !("IntersectionObserver" in window)) {
      el.classList.add("visible");
      return;
    }

    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (entrada.intersectionRatio >= UMBRAL_VISIBLE) {
          el.classList.add("visible");
        } else if (!entrada.isIntersecting) {
          const arriba = entrada.boundingClientRect.top < (entrada.rootBounds?.top ?? 0);
          el.dataset.lado = arriba ? "arriba" : "abajo";
          el.classList.remove("visible");
        }
      },
      { threshold: [0, UMBRAL_VISIBLE] }
    );

    observador.observe(el);
    return () => observador.disconnect();
  }, []);

  return ref;
}
