import { useEffect, useRef } from "react";
import "./BurbujaCursor.css";

/*
  Burbuja de texto que sigue al ratón con efecto muelle sobre los
  elementos con data-cursor="texto". Solo con ratón (no en pantallas
  táctiles) y nunca con movimiento reducido.
*/
const RIGIDEZ = 520;
const AMORTIGUACION = 30;
const MASA = 0.4;

export default function BurbujaCursor() {
  const ref = useRef(null);

  useEffect(() => {
    const burbuja = ref.current;
    const conRaton = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reducir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!burbuja || !conRaton || reducir) return;

    let x = 0, y = 0, vx = 0, vy = 0, objX = 0, objY = 0;
    let anterior = 0, enMarcha = false, zonaActual = null;

    const paso = (ahora) => {
      const dt = Math.min((ahora - anterior) / 1000, 1 / 30);
      anterior = ahora;
      vx += ((-RIGIDEZ * (x - objX) - AMORTIGUACION * vx) / MASA) * dt;
      vy += ((-RIGIDEZ * (y - objY) - AMORTIGUACION * vy) / MASA) * dt;
      x += vx * dt;
      y += vy * dt;
      burbuja.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      const quieta = Math.abs(x - objX) < 0.2 && Math.abs(y - objY) < 0.2 && Math.abs(vx) + Math.abs(vy) < 1;
      if (quieta && !zonaActual) {
        enMarcha = false;
        return;
      }
      requestAnimationFrame(paso);
    };

    const arrancar = () => {
      if (enMarcha) return;
      enMarcha = true;
      anterior = performance.now();
      requestAnimationFrame(paso);
    };

    // Delegación: funciona también con elementos que aparecen después
    const alMover = (e) => {
      const zona = e.target.closest?.("[data-cursor]");
      objX = e.clientX + 16;
      objY = e.clientY + 18;
      if (zona !== zonaActual) {
        if (zona) {
          burbuja.textContent = zona.getAttribute("data-cursor");
          if (!zonaActual) {
            x = objX;
            y = objY;
            vx = vy = 0;
          }
          burbuja.classList.add("activa");
        } else {
          burbuja.classList.remove("activa");
        }
        zonaActual = zona;
      }
      if (zona) arrancar();
    };

    const alSalir = () => {
      zonaActual = null;
      burbuja.classList.remove("activa");
    };

    document.addEventListener("pointermove", alMover, { passive: true });
    document.documentElement.addEventListener("pointerleave", alSalir);
    return () => {
      document.removeEventListener("pointermove", alMover);
      document.documentElement.removeEventListener("pointerleave", alSalir);
    };
  }, []);

  return <div ref={ref} className="burbuja" aria-hidden="true" />;
}
