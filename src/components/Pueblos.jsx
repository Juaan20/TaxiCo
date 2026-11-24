import useReveal from "../hooks/useReveal.js";
import { pueblos } from "../data/contenido.js";
import "./Pueblos.css";

export default function Pueblos() {
  const ref = useReveal();

  return (
    <section className="pueblos" aria-labelledby="pueblos-titulo">
      <div className="contenedor">
        <h2 id="pueblos-titulo" className="pueblos__titulo">
          Pensado para pueblos como
        </h2>
        <ul ref={ref} className="pueblos__lista aparece">
          {pueblos.map((pueblo) => (
            <li key={pueblo}>{pueblo}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
