import Icono from "./Icono.jsx";
import useReveal from "../hooks/useReveal.js";
import { contacto } from "../data/contenido.js";
import "./Contacto.css";

export default function Contacto() {
  const ref = useReveal();

  return (
    <section id="contacto" className="seccion contacto" aria-labelledby="contacto-titulo">
      <div className="contenedor">
        <div ref={ref} className="contacto__panel aparece">
          <p className="etiqueta-seccion contacto__etiqueta">Contacto</p>
          <h2 id="contacto-titulo" className="titulo-seccion contacto__titulo">
            Hablemos
          </h2>
          <p className="entradilla-seccion contacto__entradilla">Escríbenos o llámanos y te contestamos.</p>

          <div className="contacto__publicos">
            {contacto.publicos.map((publico) => (
              <article key={publico.titulo} className="contacto__publico">
                <Icono nombre={publico.icono} tamano={28} className="contacto__icono" />
                <h3>{publico.titulo}</h3>
                <p>{publico.texto}</p>
              </article>
            ))}
          </div>

          <ul className="contacto__datos">
            <li>
              <Icono nombre="correo" tamano={22} />
              {contacto.email ? (
                <a href={`mailto:${contacto.email}`}>{contacto.email}</a>
              ) : (
                <span>
                  Correo: <span className="marcador">[pendiente]</span>
                </span>
              )}
            </li>
            <li>
              <Icono nombre="telefono" tamano={22} />
              {contacto.telefono ? (
                <a href={`tel:${contacto.telefono.replace(/\s/g, "")}`}>{contacto.telefono}</a>
              ) : (
                <span>
                  Teléfono: <span className="marcador">[pendiente]</span>
                </span>
              )}
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
