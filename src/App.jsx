import { useEffect } from "react";
import useRuta from "./hooks/useRuta.js";
import Header from "./components/Header.jsx";
import Hero from "./components/Hero.jsx";
import Pueblos from "./components/Pueblos.jsx";
import Manifiesto from "./components/Manifiesto.jsx";
import Servicios from "./components/Servicios.jsx";
import ParaTodos from "./components/ParaTodos.jsx";
import Proyectos from "./components/Proyectos.jsx";
import Equipo from "./components/Equipo.jsx";
import Contacto from "./components/Contacto.jsx";
import Footer from "./components/Footer.jsx";
import Ficha from "./components/Ficha.jsx";
import Agentes from "./components/Agentes.jsx";
import BurbujaCursor from "./components/BurbujaCursor.jsx";
import { equipo } from "./data/contenido.js";

export default function App() {
  const ruta = useRuta();
  const persona = ruta.pagina === "ficha" ? equipo.find((p) => p.id === ruta.id) : null;
  const enAgentes = ruta.pagina === "agentes";

  // Al cambiar de página: ir a la sección pedida o arriba del todo
  useEffect(() => {
    if (ruta.seccion) {
      requestAnimationFrame(() => document.getElementById(ruta.seccion)?.scrollIntoView());
    } else {
      window.scrollTo(0, 0);
    }
  }, [ruta]);

  return (
    <>
      <a className="saltar" href="#contenido">
        Saltar al contenido
      </a>
      <Header enInicio={!persona && !enAgentes} />

      {/* Javii.tools: la página "tapa" al pie con esquinas redondeadas */}
      <div className="cubierta">
        <main id="contenido" tabIndex={-1}>
          {persona ? (
            <Ficha persona={persona} />
          ) : enAgentes ? (
            <Agentes />
          ) : (
            <>
              <Hero />
              <Pueblos />
              <Manifiesto />
              <Servicios />
              <ParaTodos />
              <Proyectos />
              <Equipo />
              <Contacto />
            </>
          )}
        </main>
      </div>

      <Footer />
      <BurbujaCursor />
    </>
  );
}
