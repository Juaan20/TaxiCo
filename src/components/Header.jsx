import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Icono from "./Icono.jsx";
import useSeccionActiva from "../hooks/useSeccionActiva.js";
import { navegacion } from "../data/contenido.js";
import "./Header.css";

const IDS = navegacion.map((n) => n.id);

/*
  Cabecera en forma de pastilla flotante (inspirada en javii.tools).
  Detrás de los enlaces hay una "píldora" que se desliza:
  - al enlace bajo el ratón o con el foco del teclado,
  - o, si no, al de la sección en la que estás.
*/
export default function Header({ enInicio }) {
  const activa = useSeccionActiva(IDS, enInicio);
  const [encima, setEncima] = useState(null);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [pildora, setPildora] = useState({ x: 0, ancho: 0, visible: false, saltar: true });
  const listaRef = useRef(null);
  const objetivo = encima ?? activa;

  // Coloca la píldora bajo el enlace objetivo
  useLayoutEffect(() => {
    const colocar = () => {
      const enlace = objetivo && listaRef.current?.querySelector(`[data-id="${objetivo}"]`);
      setPildora((antes) =>
        enlace
          ? { x: enlace.offsetLeft, ancho: enlace.offsetWidth, visible: true, saltar: !antes.visible }
          : { ...antes, visible: false }
      );
    };
    colocar();
    window.addEventListener("resize", colocar);
    return () => window.removeEventListener("resize", colocar);
  }, [objetivo]);

  // Escape cierra el menú del móvil
  useEffect(() => {
    if (!menuAbierto) return;
    const alPulsar = (e) => e.key === "Escape" && setMenuAbierto(false);
    window.addEventListener("keydown", alPulsar);
    return () => window.removeEventListener("keydown", alPulsar);
  }, [menuAbierto]);

  const cerrarMenu = () => setMenuAbierto(false);

  return (
    <header className="cabecera">
      <nav className="pastilla" aria-label="Principal">
        <a className="pastilla__logo" href="#" aria-label="TaxiCo, ir al inicio" onClick={cerrarMenu}>
          <span className="pastilla__simbolo" aria-hidden="true">
            T
          </span>
          <span className="pastilla__marca">TaxiCo</span>
        </a>

        <div className="pastilla__enlaces" ref={listaRef} onMouseLeave={() => setEncima(null)}>
          <span
            className={`pastilla__pildora ${pildora.visible ? "es-visible" : ""} ${pildora.saltar ? "sin-viaje" : ""}`}
            style={{ transform: `translateX(${pildora.x}px)`, width: pildora.ancho }}
            aria-hidden="true"
          />
          <ul>
          {navegacion.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                data-id={item.id}
                className={activa === item.id ? "es-actual" : ""}
                aria-current={activa === item.id ? "location" : undefined}
                onMouseEnter={() => setEncima(item.id)}
                onFocus={() => setEncima(item.id)}
                onBlur={() => setEncima(null)}
              >
                {item.texto}
              </a>
            </li>
          ))}
          </ul>
        </div>

        <button
          type="button"
          className="pastilla__menu"
          aria-expanded={menuAbierto}
          aria-controls="menu-movil"
          onClick={() => setMenuAbierto((abierto) => !abierto)}
        >
          <Icono nombre={menuAbierto ? "cerrar" : "menu"} tamano={22} />
          <span>{menuAbierto ? "Cerrar" : "Menú"}</span>
        </button>

        <a className="pastilla__contacto" href="#contacto" onClick={cerrarMenu}>
          Contacto
        </a>
      </nav>

      <div id="menu-movil" className="menu-movil" hidden={!menuAbierto}>
        <ul>
          {navegacion.map((item) => (
            <li key={item.id}>
              <a href={`#${item.id}`} onClick={cerrarMenu}>
                {item.texto}
                <Icono nombre="flecha" tamano={22} />
              </a>
            </li>
          ))}
          {/* También aquí, porque en móviles muy estrechos no cabe en la pastilla */}
          <li>
            <a className="menu-movil__contacto" href="#contacto" onClick={cerrarMenu}>
              Contacto
              <Icono nombre="flecha" tamano={22} />
            </a>
          </li>
        </ul>
      </div>
    </header>
  );
}
