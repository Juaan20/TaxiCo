import { navegacion } from "../data/contenido.js";
import "./Footer.css";

// El pie queda "debajo" de la página, que lo tapa con esquinas redondeadas
export default function Footer() {
  return (
    <footer className="pie">
      <div className="contenedor pie__barra">
        <div>
          <p className="pie__marca">TaxiCo</p>
          <p className="pie__lema">Oficio de siempre, herramientas de ahora.</p>
        </div>
        <nav aria-label="Pie de página">
          <ul className="pie__enlaces">
            {navegacion.map((item) => (
              <li key={item.id}>
                <a href={`#${item.id}`}>{item.texto}</a>
              </li>
            ))}
            <li>
              <a href="#contacto">Contacto</a>
            </li>
            <li>
              <a href="#/agentes">Agentes</a>
            </li>
          </ul>
        </nav>
      </div>
      <p className="contenedor pie__copy">TaxiCo · Provincia de Zaragoza · {new Date().getFullYear()}</p>
    </footer>
  );
}
