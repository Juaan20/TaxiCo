import { useEffect, useRef, useState } from "react";
import { CarTaxiFront } from "lucide-react";
import { agentes, oficina } from "../data/contenido.js";
import "./Agentes.css";

/*
  Escena con el mismo estilo que el móvil de la portada (MovilRural):
  campos, olivos y una carretera blanca. La sede tiene forma de seta: una
  cabeza ovalada con una ventana por agente sobre un tronco con la puerta
  abajo, adonde llega la carretera desde la casa de los agentes.
*/
const CASA = { x: 418, y: 162 };
const TRONCO = { ancho: 48, arriba: 110 };
const DURACION = 3200; // ms que tarda el taxi en hacer el viaje

// Cabeza de la sede: crece si hay más agentes
const VENTANA = { ancho: 30, alto: 36, hueco: 10 };
const filaVentanas = agentes.length * VENTANA.ancho + (agentes.length - 1) * VENTANA.hueco;
const CABEZA = { x: 22, y: 14, ancho: Math.max(232, filaVentanas + 60), alto: 112 };
const centroCabeza = CABEZA.x + CABEZA.ancho / 2;
const PUERTA = { x: centroCabeza, y: 250 }; // al pie del tronco de la sede
const CARRETERA = `M${CASA.x} ${CASA.y} C 360 162, 344 204, 300 228 S 210 ${PUERTA.y}, ${PUERTA.x} ${PUERTA.y}`;
const xVentana = (i) => centroCabeza - filaVentanas / 2 + i * (VENTANA.ancho + VENTANA.hueco);

const PELO = ["#3A2A20", "#C9A15A", "#6B3E26", "#2B2B2B", "#A0522D"];

// Avatar del agente, dibujado en una caja de 46 × 54 (el tamaño de la ventana)
function Avatar({ color, i }) {
  return (
    <g>
      <path d="M8 54 C 8 40, 14 36, 23 36 C 32 36, 38 40, 38 54 Z" fill={color} />
      <rect x="19" y="30" width="8" height="7" fill="#E8B98F" />
      <circle cx="23" cy="24" r="10" fill="#F1C7A1" />
      <path d="M13 24 C 12 12, 34 12, 33 24 C 30 18, 18 17, 13 24 Z" fill={PELO[i % PELO.length]} />
      <circle cx="19.5" cy="26" r="1.3" fill="#2B2B2B" />
      <circle cx="26.5" cy="26" r="1.3" fill="#2B2B2B" />
      <path d="M20.5 30 Q 23 32, 25.5 30" fill="none" stroke="#2B2B2B" strokeWidth="1.2" strokeLinecap="round" />
    </g>
  );
}

const suavizar = (t) => 0.5 - Math.cos(Math.PI * t) / 2; // arranca y frena despacio

// Taxi que recorre la carretera al montarse y avisa al llegar
function Taxi({ camino, ida, color, alLlegar }) {
  const ref = useRef(null);

  useEffect(() => {
    const ruta = camino.current;
    const largo = ruta.getTotalLength();
    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const inicio = performance.now();
    let id;
    const paso = (ahora) => {
      const avance = reducido ? 1 : Math.min((ahora - inicio) / DURACION, 1);
      const { x, y } = ruta.getPointAtLength(suavizar(ida ? avance : 1 - avance) * largo);
      ref.current.setAttribute("transform", `translate(${x} ${y})`);
      if (avance < 1) id = requestAnimationFrame(paso);
      else alLlegar();
    };
    id = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(id);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const salida = ida ? CASA : PUERTA;
  return (
    <g ref={ref} transform={`translate(${salida.x} ${salida.y})`}>
      <circle r="11" fill="#F2B705" stroke={color} strokeWidth="2.5" />
      <CarTaxiFront x="-7" y="-7" width="14" height="14" strokeWidth="2.2" color="#2B2B2B" />
    </g>
  );
}

// Llama al servidor de agente-reservas (Vite pasa /api a http://127.0.0.1:8000)
async function api(ruta, cuerpo) {
  const r = await fetch(`/api${ruta}`, cuerpo ? { method: "POST", body: JSON.stringify(cuerpo) } : undefined);
  const datos = await r.json().catch(() => null);
  if (!r.ok || !datos) throw new Error(datos?.error || oficina.chat.sinServidor);
  return datos;
}

function Chat({ agente, taxistas, alCambiar }) {
  const t = oficina.chat;
  const conTelefono = agente.id === "taxista" || agente.id === "atencion";
  const [telefono, setTelefono] = useState(agente.id === "atencion" ? "600000000" : (taxistas[0]?.telefono ?? ""));
  const [mensajes, setMensajes] = useState([]);
  const [historial, setHistorial] = useState([]);
  const [texto, setTexto] = useState("");
  const [pensando, setPensando] = useState(false);
  const log = useRef(null);

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [mensajes, pensando]);

  useEffect(() => {
    if (agente.id === "taxista" && !telefono && taxistas[0]) setTelefono(taxistas[0].telefono); // llegan después
  }, [taxistas]); // eslint-disable-line react-hooks/exhaustive-deps

  const decir = (de, contenido) => setMensajes((antes) => [...antes, { de, contenido }]);
  const cambiarTelefono = (nuevo) => {
    setTelefono(nuevo);
    setMensajes([]); // otra persona: otra conversación
    setHistorial([]);
  };

  async function trabajar(accion) {
    setPensando(true);
    try {
      await accion();
    } catch (e) {
      decir("error", e.message === "Failed to fetch" ? t.sinServidor : e.message);
    } finally {
      setPensando(false);
      alCambiar();
    }
  }

  const enviar = (e) => {
    e.preventDefault();
    const mensaje = texto.trim();
    if (!mensaje || pensando) return;
    setTexto("");
    decir("tu", mensaje);
    trabajar(async () => {
      const r = await api("/mensaje", { agente: agente.id.toUpperCase(), historial, mensaje, telefono });
      setHistorial(r.historial);
      decir("agente", r.respuesta);
    });
  };

  const revisar = () =>
    trabajar(async () => {
      const r = await api("/coordinador", {});
      decir("agente", r.hecho.length ? r.hecho.join("\n") : t.nadaQueHacer);
    });

  return (
    <section className="tarjeta agentes__chat" style={{ "--color-agente": agente.color }} aria-label={t.titulo(agente.nombre)}>
      <h2 className="agentes__chat-titulo">{t.titulo(agente.nombre)}</h2>
      {agente.id === "coordinador" && <p>{t.explicaCoordinador}</p>}
      {conTelefono && (
        <label className="agentes__campo">
          {agente.id === "taxista" ? t.soyTaxista : t.miTelefono}
          {agente.id === "taxista" ? (
            <select value={telefono} onChange={(e) => cambiarTelefono(e.target.value)}>
              {taxistas.map((x) => (
                <option key={x.telefono} value={x.telefono}>
                  {x.nombre} ({x.telefono})
                </option>
              ))}
            </select>
          ) : (
            <input value={telefono} inputMode="tel" onChange={(e) => cambiarTelefono(e.target.value)} />
          )}
        </label>
      )}

      <div className="agentes__mensajes" ref={log} role="log" aria-live="polite">
        {mensajes.map((m, i) => (
          <p key={i} className={`agentes__mensaje agentes__mensaje--${m.de}`}>
            <strong>{m.de === "tu" ? t.tu : agente.nombre}</strong>
            {m.contenido}
          </p>
        ))}
        {pensando && <p className="agentes__mensaje agentes__mensaje--agente">{t.pensando}</p>}
      </div>

      {agente.id === "coordinador" ? (
        <button type="button" className="boton boton--sin-icono boton--amarillo" onClick={revisar} disabled={pensando}>
          {t.revisar}
        </button>
      ) : (
        <form className="agentes__escribir" onSubmit={enviar}>
          <label className="solo-lectores" htmlFor="agentes-texto">
            {t.escribe}
          </label>
          <input id="agentes-texto" value={texto} placeholder={t.escribe} autoComplete="off" onChange={(e) => setTexto(e.target.value)} />
          <button type="submit" className="boton boton--sin-icono boton--amarillo" disabled={pensando || !texto.trim()}>
            {t.enviar}
          </button>
        </form>
      )}
    </section>
  );
}

function Panel({ datos, alActualizar }) {
  const p = oficina.panel;
  const lista = (titulo, elementos, pintar) => (
    <div>
      <h3>{titulo}</h3>
      {elementos.length ? <ul>{elementos.map(pintar)}</ul> : <p>{p.vacio}</p>}
    </div>
  );
  return (
    <section className="tarjeta agentes__panel" aria-label={p.titulo}>
      <div className="agentes__panel-cabecera">
        <h2>{p.titulo}</h2>
        <button type="button" className="boton boton--sin-icono boton--blanco" onClick={alActualizar}>
          {p.actualizar}
        </button>
      </div>
      <div className="agentes__panel-columnas">
        {lista(p.reservas, datos.reservas, (r) => (
          <li key={r.id}>
            <span className={`agentes__etiqueta agentes__etiqueta--${r.estado}`}>{p.estadosReserva[r.estado] ?? r.estado}</span>
            {r.taxista ? ` ${p.aceptadaPor(r.taxista)}` : r.ofrecida_a ? ` ${p.ofrecidaA(r.ofrecida_a)}` : ""}
            <br />
            {r.resumen}
          </li>
        ))}
        {lista(p.avisos, datos.avisos, (a) => (
          <li key={a.creado_en + a.texto}>
            <strong>{p.para(a.para)}</strong>
            <br />
            {a.texto}
          </li>
        ))}
        {lista(p.incidencias, datos.incidencias, (i) => (
          <li key={i.creada_en + i.descripcion}>
            {i.urgente && <span className="agentes__etiqueta agentes__etiqueta--urgente">{p.urgente}</span>} {i.tipo.replaceAll("_", " ")}
            <br />
            {i.descripcion}
          </li>
        ))}
      </div>
    </section>
  );
}

export default function Agentes() {
  const camino = useRef(null);
  const [estados, setEstados] = useState(() => Object.fromEntries(agentes.map((a) => [a.id, "casa"])));
  const poner = (id, estado) => setEstados((antes) => ({ ...antes, [id]: estado }));
  const enLaSede = agentes.filter((a) => estados[a.id] === "sede").length;
  const [abierto, setAbierto] = useState(null);
  const [panel, setPanel] = useState({ reservas: [], avisos: [], incidencias: [], taxistas: [] });

  const cargar = () => api("/estado").then(setPanel, () => {}); // sin servidor, el chat ya lo explica
  useEffect(() => {
    cargar();
  }, []);

  const hablar = (id) => {
    setAbierto(id);
    if (estados[id] === "casa") poner(id, "ida"); // al empezar a trabajar, coge el taxi a la sede
  };
  const agenteAbierto = agentes.find((a) => a.id === abierto);

  return (
    <div className="agentes contenedor">
      <span className="etiqueta-seccion">{oficina.etiqueta}</span>
      <h1 className="titulo-seccion">{oficina.titulo}</h1>
      <p className="entradilla-seccion">{oficina.entradilla}</p>

      <div className="agentes__escena">
        <svg viewBox="0 0 480 300" aria-hidden="true">
          <defs>
            <pattern id="agentes-olivos" width="9" height="9" patternUnits="userSpaceOnUse">
              <circle cx="4.5" cy="4.5" r="1.8" fill="#8C9A5E" />
            </pattern>
            <pattern id="agentes-surcos" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
              <line x1="0" y1="0" x2="0" y2="5" stroke="#BFA66A" strokeWidth="1" />
            </pattern>
          </defs>

          {/* Campos */}
          <rect width="480" height="300" fill="#E8DDB5" />
          <g stroke="#F6EFD9" strokeWidth="1.5">
            <polygon points="0,140 90,150 120,300 0,300" fill="#CDB683" />
            <polygon points="0,140 90,150 120,300 0,300" fill="url(#agentes-surcos)" />
            <polygon points="270,0 480,0 480,90 330,110 290,60" fill="#CFD6A3" />
            <polygon points="270,0 480,0 480,90 330,110 290,60" fill="url(#agentes-olivos)" />
            <polygon points="290,60 330,110 300,180 200,170 250,60" fill="#E6D9A8" />
            <polygon points="330,110 480,90 480,200 380,200 300,180" fill="#D2C083" />
            <polygon points="200,170 300,180 380,200 340,300 140,300" fill="#CBD4A0" />
            <polygon points="200,170 300,180 380,200 340,300 140,300" fill="url(#agentes-olivos)" />
            <polygon points="380,200 480,200 480,300 340,300" fill="#D8C88F" />
            <polygon points="380,200 480,200 480,300 340,300" fill="url(#agentes-surcos)" />
          </g>

          {/* Río */}
          <path d="M250 0 C 240 40, 280 70, 262 110 S 210 150, 228 186" fill="none" stroke="#9CC3D5" strokeWidth="3" strokeLinecap="round" />

          {/* Carretera: de la casa a la puerta de la sede */}
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d={CARRETERA} stroke="#BDB08A" strokeWidth="16" />
            <path d={CARRETERA} stroke="#FFFFFF" strokeWidth="12" />
            <path ref={camino} d={CARRETERA} stroke="#E3D6AE" strokeWidth="1.5" strokeDasharray="5 7" />
          </g>

          {/* Casa de los agentes, con un par de olivos */}
          <g className="agentes__casa">
            <circle cx="452" cy="146" r="9" fill="#8C9A5E" />
            <circle cx="462" cy="156" r="6" fill="#7A8A4E" />
            <rect x="394" y="122" width="48" height="36" rx="3" fill="#FAF7F0" />
            <path d="M388 126 L418 100 L448 126 Z" fill="#D98B5F" stroke="#B86F47" strokeWidth="1.5" strokeLinejoin="round" />
            <rect x="411" y="138" width="14" height="20" rx="2" fill="#2B2B2B" />
            <rect x="400" y="132" width="8" height="8" rx="1.5" fill="#9CC3D5" />
            <rect x="429" y="132" width="8" height="8" rx="1.5" fill="#9CC3D5" />
          </g>
          <rect x="384" y="72" width="68" height="18" rx="9" fill="#FFFFFF" />
          <text className="agentes__rotulo" x="418" y="85" textAnchor="middle">
            Casa
          </text>

          {/* Taxis en camino (debajo de la sede: entran en ella) */}
          {agentes.map((a) =>
            estados[a.id] === "ida" || estados[a.id] === "vuelta" ? (
              <Taxi
                key={a.id}
                camino={camino}
                ida={estados[a.id] === "ida"}
                color={a.color}
                alLlegar={() => poner(a.id, estados[a.id] === "ida" ? "sede" : "casa")}
              />
            ) : null,
          )}

          {/* Sede en forma de seta: tronco con la puerta abajo y cabeza con las ventanas */}
          <g className="agentes__sede">
            <rect
              x={centroCabeza - TRONCO.ancho / 2}
              y={TRONCO.arriba}
              width={TRONCO.ancho}
              height={PUERTA.y + 4 - TRONCO.arriba}
              rx="6"
              fill="#FFFFFF"
              stroke="#F2B705"
              strokeWidth="4"
            />
            <rect x={PUERTA.x - 10} y={PUERTA.y - 24} width="20" height="28" rx="10" fill="#2B2B2B" />
            <rect
              x={CABEZA.x}
              y={CABEZA.y}
              width={CABEZA.ancho}
              height={CABEZA.alto}
              rx={CABEZA.alto / 2}
              fill="#FFFFFF"
              stroke="#F2B705"
              strokeWidth="4"
            />
            <text className="agentes__marca" x={centroCabeza} y={CABEZA.y + 34} textAnchor="middle">
              Taxi<tspan fill="#C8102E">Co</tspan>
            </text>
            {agentes.map((a, i) => {
              const x = xVentana(i);
              const y = CABEZA.y + 50;
              const dentro = estados[a.id] === "sede";
              return (
                <g key={a.id}>
                  <rect
                    className="agentes__ventana"
                    x={x}
                    y={y}
                    width={VENTANA.ancho}
                    height={VENTANA.alto}
                    rx="8"
                    fill={dentro ? "#FFF1C2" : "#2B2B2B"}
                  />
                  {dentro ? (
                    <g clipPath={`url(#ventana-${a.id})`}>
                      <g transform={`translate(${x} ${y}) scale(${VENTANA.ancho / 46})`}>
                        <g className="agentes__asomado">
                          <Avatar color={a.color} i={i} />
                        </g>
                      </g>
                    </g>
                  ) : (
                    <path d={`M${x + 7} ${y + 22} L${x + 18} ${y + 8}`} stroke="rgba(255,255,255,0.18)" strokeWidth="3" strokeLinecap="round" />
                  )}
                  <clipPath id={`ventana-${a.id}`}>
                    <rect x={x} y={y} width={VENTANA.ancho} height={VENTANA.alto} rx="8" />
                  </clipPath>
                </g>
              );
            })}
          </g>
        </svg>

        <p className="agentes__resumen">{oficina.enLaSede(enLaSede, agentes.length)}</p>
      </div>

      <ul className="agentes__lista">
        {agentes.map((a, i) => {
          const estado = estados[a.id];
          return (
            <li key={a.id} className="tarjeta agentes__ficha" style={{ "--color-agente": a.color }}>
              <div className="agentes__cabecera">
                <svg className="agentes__avatar" viewBox="0 0 46 54" aria-hidden="true">
                  <Avatar color={a.color} i={i} />
                </svg>
                <h2 className="agentes__nombre">{a.nombre}</h2>
              </div>
              <p>{a.tarea}</p>
              <p className={`agentes__estado agentes__estado--${estado}`} aria-live="polite">
                {oficina.estados[estado]}
              </p>
              <div className="agentes__botones">
                <button
                  type="button"
                  className="boton boton--sin-icono boton--amarillo"
                  aria-pressed={abierto === a.id}
                  onClick={() => hablar(a.id)}
                >
                  {oficina.botonIr}
                </button>
                {estado === "sede" && (
                  <button type="button" className="boton boton--sin-icono boton--blanco" onClick={() => poner(a.id, "vuelta")}>
                    {oficina.botonVolver}
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      {agenteAbierto && <Chat key={agenteAbierto.id} agente={agenteAbierto} taxistas={panel.taxistas} alCambiar={cargar} />}
      <Panel datos={panel} alActualizar={cargar} />
    </div>
  );
}
