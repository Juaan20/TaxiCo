import useReveal from "../hooks/useReveal.js";
import { proyectos } from "../data/contenido.js";
import "./Proyectos.css";

function Proyecto({ proyecto, indice }) {
  const ref = useReveal();
  return (
    <article ref={ref} className="tarjeta proyecto aparece" style={{ "--retardo": `${indice * 100}ms` }}>
      <span className="proyecto__numero" aria-hidden="true">
        {String(indice + 1).padStart(2, "0")}
      </span>
      <span className="proyecto__estado">En preparación</span>
      <h3 className="proyecto__titulo">{proyecto.titulo}</h3>
      <p className="proyecto__texto">{proyecto.texto}</p>
    </article>
  );
}

export default function Proyectos() {
  const ref = useReveal();

  return (
    <section id="proyectos" className="seccion" aria-labelledby="proyectos-titulo">
      <div className="contenedor">
        <div ref={ref} className="aparece">
          <p className="etiqueta-seccion">Proyectos</p>
          <h2 id="proyectos-titulo" className="titulo-seccion">
            Empezamos paso a paso
          </h2>
          <p className="entradilla-seccion">
            Queremos empezar con pilotos pequeños, junto a taxistas, ayuntamientos y entidades. Estas son nuestras
            propuestas.
          </p>
        </div>

        <div className="proyectos__rejilla">
          {proyectos.map((proyecto, i) => (
            <Proyecto key={proyecto.titulo} proyecto={proyecto} indice={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
