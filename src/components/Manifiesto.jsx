import { useEffect, useRef } from "react";
import { manifiesto } from "../data/contenido.js";
import "./Manifiesto.css";

// Frase grande que se va iluminando palabra a palabra al hacer scroll
export default function Manifiesto() {
  const ref = useRef(null);

  useEffect(() => {
    const parrafo = ref.current;
    if (!parrafo || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const palabras = [...parrafo.querySelectorAll(".palabra")];
    parrafo.classList.add("iluminable");
    let pendiente = false;

    const iluminar = () => {
      pendiente = false;
      const alto = window.innerHeight;
      const caja = parrafo.getBoundingClientRect();
      // 0 cuando asoma por abajo; 1 cuando llega a la parte alta
      const avance = Math.min(1, Math.max(0, (alto * 0.85 - caja.top) / (caja.height + alto * 0.35)));
      palabras.forEach((palabra, i) => {
        const luz = Math.min(1, Math.max(0, avance * palabras.length - i));
        palabra.style.opacity = (0.18 + 0.82 * luz).toFixed(3);
      });
    };
    const pedir = () => {
      if (!pendiente) {
        pendiente = true;
        requestAnimationFrame(iluminar);
      }
    };

    iluminar();
    window.addEventListener("scroll", pedir, { passive: true });
    window.addEventListener("resize", pedir);
    return () => {
      window.removeEventListener("scroll", pedir);
      window.removeEventListener("resize", pedir);
    };
  }, []);

  const trocear = (texto) =>
    texto.split(" ").map((p, i) => (
      <span key={i}>
        <span className="palabra">{p}</span>{" "}
      </span>
    ));

  return (
    <section className="manifiesto" aria-label="Nuestra idea">
      <div className="contenedor">
        <p ref={ref} className="manifiesto__texto">
          {trocear(manifiesto.antes)}
          <strong>{trocear(manifiesto.resalte)}</strong>
          {trocear(manifiesto.despues)}
        </p>
      </div>
    </section>
  );
}
