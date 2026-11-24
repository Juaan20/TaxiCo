import "./TitularAnimado.css";

/*
  Titular con letras que "saltan" a su sitio (técnica vista en javii.tools,
  reescrita con CSS en lugar de Framer Motion):
  - Cada letra es un <span> con su propio retardo (--retardo).
  - Entra con un rebote: escala 0 -> 1,45 -> 0,86 -> 1,1 -> 1 y giro
    -22° -> 14° -> -7° -> 3° -> 0°, en 1,15 s.
  - Mientras rebota lleva un color de la paleta (--destello) y al final
    se asienta en su color definitivo (--final).
  - Al pasar el ratón, la letra se menea (una de cinco variantes).
  El texto completo va aparte para lectores de pantalla.
*/

const DESTELLOS = ["#F2B705", "#C8102E", "#E07A1F", "#5E7A3A", "#F2B705", "#C8102E"];
const VARIANTES_MENEO = 5;

function alPasarRaton(e) {
  const letra = e.currentTarget;
  if (!letra.dataset.asentada || letra.dataset.meneando) return;
  letra.dataset.meneando = "1";
  letra.classList.add(`menea-${Number(letra.dataset.indice) % VARIANTES_MENEO}`);
}

function alTerminarAnimacion(e) {
  const letra = e.currentTarget;
  if (e.animationName === "letra-entra") {
    letra.dataset.asentada = "1";
    letra.classList.add("asentada");
  } else if (e.animationName.startsWith("menea")) {
    letra.className = letra.className.replace(/\s?menea-\d/g, "");
    delete letra.dataset.meneando;
  }
}

export default function TitularAnimado({ id, lineas, retardoBase = 0.25, paso = 0.045 }) {
  const textoCompleto = lineas.map((linea) => linea.map((t) => t.texto).join("")).join(" ");
  let indice = 0;

  return (
    <h1 id={id} className="titular">
      <span className="solo-lectores">{textoCompleto}</span>
      <span aria-hidden="true">
        {lineas.map((linea, l) => (
          <span key={l} className="titular__linea">
            {linea.map((trozo, t) =>
              trozo.texto.split(/(\s+)/).map((palabra, p) => {
                if (!palabra) return null;
                if (/^\s+$/.test(palabra)) return " ";
                return (
                  // Las letras de una palabra nunca se separan de línea
                  <span key={`${t}-${p}`} className="titular__palabra">
                    {[...palabra].map((caracter) => {
                      const i = indice++;
                      return (
                        <span
                          key={i}
                          className={`letra ${trozo.resalte ? "letra--resalte" : ""}`}
                          data-indice={i}
                          style={{
                            "--retardo": `${(retardoBase + paso * i).toFixed(3)}s`,
                            "--destello": DESTELLOS[i % DESTELLOS.length],
                          }}
                          onMouseEnter={alPasarRaton}
                          onAnimationEnd={alTerminarAnimacion}
                        >
                          {caracter}
                        </span>
                      );
                    })}
                  </span>
                );
              })
            )}
          </span>
        ))}
      </span>
    </h1>
  );
}

// Cuántas letras tiene el titular (para encadenar lo que aparece después)
export function contarLetras(lineas) {
  return lineas.flat().reduce((total, t) => total + t.texto.replace(/\s/g, "").length, 0);
}
