import Icono from "./Icono.jsx";
import TitularAnimado, { contarLetras } from "./TitularAnimado.jsx";
import MovilRural from "./MovilRural.jsx";
import { portada } from "../data/contenido.js";
import "./Hero.css";

const RETARDO_BASE = 0.35; // s antes de la primera letra
const PASO = 0.045; // s entre letras

export default function Hero() {
  // Lo que va después del titular aparece cuando las letras casi han terminado
  const finTitular = RETARDO_BASE + PASO * contarLetras(portada.titular) + 0.3;

  return (
    <section id="inicio" className="hero" aria-labelledby="hero-titulo" style={{ "--fin-titular": `${finTitular}s` }}>
      <div className="hero__fondo" aria-hidden="true" />

      <div className="contenedor hero__contenido">
        {/* Columna izquierda: textos. Columna derecha: el móvil */}
        <div className="hero__texto">
        <p className="hero__etiqueta">
          <span className="hero__punto" aria-hidden="true" />
          {portada.etiqueta}
        </p>

        <TitularAnimado id="hero-titulo" lineas={portada.titular} retardoBase={RETARDO_BASE} paso={PASO} />

        <p className="hero__entradilla hero__despues">{portada.entradilla}</p>

        <div className="hero__acciones hero__despues">
          <a className="boton boton--amarillo" href="#servicios">
            <span className="boton__icono">
              <Icono nombre="vecinos" tamano={22} />
            </span>
            Soy vecino o familiar
          </a>
          <a className="boton boton--blanco" href="#contacto">
            <span className="boton__icono">
              <Icono nombre="taxista" tamano={22} />
            </span>
            Soy taxista
          </a>
          <a className="boton boton--blanco" href="#proyectos">
            <span className="boton__icono">
              <Icono nombre="entidades" tamano={22} />
            </span>
            Soy ayuntamiento o entidad
          </a>
        </div>
        </div>

        <div className="hero__escena hero__despues">
          <MovilRural />
        </div>
      </div>
    </section>
  );
}
