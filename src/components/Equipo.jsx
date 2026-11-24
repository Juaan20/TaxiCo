import Icono from "./Icono.jsx";
import useReveal from "../hooks/useReveal.js";
import { equipo } from "../data/contenido.js";
import "./Equipo.css";

function Persona({ persona, indice }) {
  const ref = useReveal();
  return (
    <a
      ref={ref}
      className="tarjeta persona aparece"
      href={`#/equipo/${persona.id}`}
      style={{ "--retardo": `${indice * 100}ms` }}
      data-cursor="Ver ficha"
    >
      <img
        className="persona__foto"
        src={persona.foto}
        alt=""
        width="640"
        height="640"
        loading="lazy"
        decoding="async"
        style={{ objectPosition: persona.encuadre }}
      />
      <h3 className="persona__nombre">{persona.nombreCorto}</h3>
      <p className="persona__perfil">{persona.perfil}</p>
      <span className="boton boton--blanco boton--sin-icono persona__boton">
        Ver ficha
        <Icono nombre="flecha" tamano={20} />
      </span>
    </a>
  );
}

export default function Equipo() {
  const ref = useReveal();

  return (
    <section id="equipo" className="seccion equipo" aria-labelledby="equipo-titulo">
      <div className="contenedor">
        <div ref={ref} className="aparece">
          <p className="etiqueta-seccion">Equipo</p>
          <h2 id="equipo-titulo" className="titulo-seccion">
            Quiénes somos
          </h2>
          <p className="entradilla-seccion">
            Somos tres técnicos superiores en Desarrollo de Aplicaciones Multiplataforma (DAM).
          </p>
        </div>

        <div className="equipo__rejilla">
          {equipo.map((persona, i) => (
            <Persona key={persona.id} persona={persona} indice={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
