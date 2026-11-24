import Icono from "./Icono.jsx";
import useReveal from "../hooks/useReveal.js";
import "./Ficha.css";

function Bloque({ icono, titulo, ancho = false, indice = 0, children }) {
  const ref = useReveal();
  const id = `ficha-${icono}`;
  return (
    <section
      ref={ref}
      className={`tarjeta ficha__bloque aparece ${ancho ? "ficha__bloque--ancho" : ""}`}
      style={{ "--retardo": `${indice * 80}ms` }}
      aria-labelledby={id}
    >
      <span className="icono-baldosa">
        <Icono nombre={icono} tamano={28} />
      </span>
      <h2 id={id} className="ficha__subtitulo">
        {titulo}
      </h2>
      {children}
    </section>
  );
}

// Ficha de una persona del equipo (ruta #/equipo/<id>)
export default function Ficha({ persona }) {
  return (
    <div className="ficha contenedor">
      <a className="ficha__volver" href="#equipo">
        <Icono nombre="flechaAtras" tamano={22} />
        Volver al equipo
      </a>

      <header className="ficha__cabecera">
        <img
          className="ficha__foto"
          src={persona.foto}
          alt={`Foto de ${persona.nombre}`}
          width="640"
          height="640"
          style={{ objectPosition: persona.encuadre }}
        />
        <div>
          <p className="etiqueta-seccion">Equipo TaxiCo</p>
          <h1 className="ficha__nombre">{persona.nombre}</h1>
          <p className="ficha__perfil">{persona.perfil}</p>
        </div>
      </header>

      <div className="ficha__bloques">
        <Bloque icono="hola" titulo="Quién soy" ancho>
          {persona.presentacion.map((parrafo) => (
            <p key={parrafo} className="ficha__parrafo">
              {parrafo}
            </p>
          ))}
          {persona.destacado && <p className="ficha__destacado">{persona.destacado}</p>}
        </Bloque>

        <Bloque icono="experiencia" titulo="Experiencia" indice={1}>
          <ul className="ficha__lista">
            {persona.experiencia.map((punto) => (
              <li key={punto}>{punto}</li>
            ))}
          </ul>
        </Bloque>

        <Bloque icono="habilidades" titulo="Qué sé hacer" indice={2}>
          <ul className="ficha__etiquetas">
            {persona.habilidades.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
          {persona.aprendiendo && <p className="ficha__parrafo">{persona.aprendiendo}</p>}
        </Bloque>

        <Bloque icono="formacion" titulo="Formación" indice={3}>
          <ul className="ficha__lista">
            {persona.formacion.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </Bloque>

        <Bloque icono="externo" titulo="Dónde encontrarme" indice={4}>
          <div className="ficha__enlaces">
            <a className="boton boton--oscuro boton--sin-icono" href={persona.linkedin} rel="me">
              LinkedIn
              <Icono nombre="externo" tamano={20} />
            </a>
            <a className="boton boton--blanco boton--sin-icono" href={persona.github} rel="me">
              GitHub
              <Icono nombre="externo" tamano={20} />
            </a>
          </div>
        </Bloque>
      </div>
    </div>
  );
}
