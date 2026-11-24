import Icono from "./Icono.jsx";
import useReveal from "../hooks/useReveal.js";
import { servicios, vecinos } from "../data/contenido.js";
import "./Servicios.css";

function TarjetaServicio({ servicio, indice }) {
  const ref = useReveal();
  return (
    <article ref={ref} className="tarjeta servicio aparece" style={{ "--retardo": `${indice * 90}ms` }}>
      <span className="icono-baldosa servicio__icono">
        <Icono nombre={servicio.icono} tamano={30} />
      </span>
      <h3 className="servicio__titulo">{servicio.titulo}</h3>
      <p className="servicio__texto">{servicio.texto}</p>
      {servicio.lista && (
        <ul className="servicio__lista">
          {servicio.lista.map((punto) => (
            <li key={punto}>{punto}</li>
          ))}
        </ul>
      )}
    </article>
  );
}

export default function Servicios() {
  const refCabecera = useReveal();
  const refVecinos = useReveal();

  return (
    <section id="servicios" className="seccion" aria-labelledby="servicios-titulo">
      <div className="contenedor">
        <div ref={refCabecera} className="aparece">
          <p className="etiqueta-seccion">Servicios</p>
          <h2 id="servicios-titulo" className="titulo-seccion">
            Qué puedes hacer con TaxiCo
          </h2>
          <p className="entradilla-seccion">Dos formas de pedir tu taxi, y una de compartir coche con tus vecinos.</p>
        </div>

        <div className="servicios__rejilla">
          {servicios.map((servicio, i) => (
            <TarjetaServicio key={servicio.titulo} servicio={servicio} indice={i} />
          ))}
        </div>

        {/* TaxiCo Vecinos: servicio distinto del taxi, en un bloque oscuro aparte */}
        <article ref={refVecinos} className="vecinos aparece" aria-labelledby="vecinos-titulo">
          <span className="icono-baldosa vecinos__icono">
            <Icono nombre="vecinosCoche" tamano={30} />
          </span>
          <div>
            <p className="vecinos__aviso">{vecinos.aviso}</p>
            <h3 id="vecinos-titulo" className="vecinos__titulo">
              {vecinos.titulo}
            </h3>
            <p className="vecinos__texto">{vecinos.texto}</p>
            <p className="vecinos__texto">{vecinos.nota}</p>
          </div>
        </article>
      </div>
    </section>
  );
}
