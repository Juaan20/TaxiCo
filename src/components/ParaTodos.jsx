import Icono from "./Icono.jsx";
import useReveal from "../hooks/useReveal.js";
import { paraTodos } from "../data/contenido.js";
import "./ParaTodos.css";

function Filtro({ filtro, indice }) {
  const ref = useReveal();
  return (
    <article ref={ref} className="tarjeta filtro aparece" style={{ "--retardo": `${indice * 100}ms` }}>
      <span className="icono-baldosa icono-baldosa--rojo">
        <Icono nombre={filtro.icono} tamano={30} />
      </span>
      <h3 className="filtro__titulo">{filtro.titulo}</h3>
      <p className="filtro__texto">{filtro.texto}</p>
    </article>
  );
}

export default function ParaTodos() {
  const ref = useReveal();

  return (
    <section id="para-todos" className="seccion para-todos" aria-labelledby="para-todos-titulo">
      <div className="contenedor">
        <div ref={ref} className="aparece">
          <p className="etiqueta-seccion">TaxiCo Para Todos</p>
          <h2 id="para-todos-titulo" className="titulo-seccion">
            Un taxi para cada persona
          </h2>
          <p className="entradilla-seccion">Cuando pides un taxi, puedes elegir el que mejor te viene.</p>
        </div>

        <div className="para-todos__rejilla">
          {paraTodos.map((filtro, i) => (
            <Filtro key={filtro.titulo} filtro={filtro} indice={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
