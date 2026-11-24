import { useEffect, useRef } from "react";
import { Accessibility, CalendarClock, CarTaxiFront, Dog } from "lucide-react";
import "./MovilRural.css";

// Mismo trazado para la carretera, la ruta dibujada y el recorrido del taxi
const CARRETERA = "M58 240 C 92 222, 48 186, 82 160 S 152 140, 128 108 S 146 74, 158 62";

/*
  Ilustración decorativa: un móvil con un viaje de Lécera a Belchite
  entre campos de cereal y olivos. El taxi recorre la carretera con
  una animación SVG (animateMotion). Con movimiento reducido se muestra
  directamente el final del viaje.
*/
export default function MovilRural() {
  const svgRef = useRef(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (svg && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      svg.pauseAnimations();
      svg.setCurrentTime(30);
    }
  }, []);

  return (
    <div className="escena" aria-hidden="true" data-cursor="De pueblo a pueblo">
      <div className="movil">
        <div className="movil__pantalla">
          <svg ref={svgRef} className="mapa" viewBox="0 0 220 440" preserveAspectRatio="xMidYMid slice">
            <defs>
              <pattern id="olivos" width="9" height="9" patternUnits="userSpaceOnUse">
                <circle cx="4.5" cy="4.5" r="1.8" fill="#8C9A5E" />
              </pattern>
              <pattern id="surcos" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
                <line x1="0" y1="0" x2="0" y2="5" stroke="#BFA66A" strokeWidth="1" />
              </pattern>
            </defs>

            <rect width="220" height="440" fill="#E8DDB5" />

            {/* Campos: cereal, olivos y tierra arada */}
            <g stroke="#F6EFD9" strokeWidth="1.5">
              <polygon points="0,0 90,0 70,70 0,85" fill="#D9C78C" />
              <polygon points="90,0 220,0 220,40 150,60 70,70" fill="#CFD6A3" />
              <polygon points="90,0 220,0 220,40 150,60 70,70" fill="url(#olivos)" />
              <polygon points="0,85 70,70 95,150 0,170" fill="#CDB683" />
              <polygon points="0,85 70,70 95,150 0,170" fill="url(#surcos)" />
              <polygon points="70,70 150,60 165,130 95,150" fill="#E6D9A8" />
              <polygon points="150,60 220,40 220,150 165,130" fill="#D2C083" />
              <polygon points="0,170 95,150 110,240 0,260" fill="#CBD4A0" />
              <polygon points="0,170 95,150 110,240 0,260" fill="url(#olivos)" />
              <polygon points="95,150 165,130 220,150 220,250 110,240" fill="#E3CF98" />
              <polygon points="165,130 220,150 220,250 170,230" fill="url(#surcos)" />
              <polygon points="0,260 110,240 220,250 220,440 0,440" fill="#D8C88F" />
            </g>

            {/* Río */}
            <path d="M0 118 C 40 108, 60 140, 100 128 S 170 90, 220 104" fill="none" stroke="#9CC3D5" strokeWidth="3" strokeLinecap="round" />

            {/* Carreteras */}
            <g fill="none" strokeLinecap="round">
              <path d="M58 240 C 40 255, 30 290, 10 330 M158 62 C 168 45, 185 25, 205 0" stroke="#BDB08A" strokeWidth="9" />
              <path d="M58 240 C 40 255, 30 290, 10 330 M158 62 C 168 45, 185 25, 205 0" stroke="#FFFFFF" strokeWidth="6" />
              <path id="carretera" d={CARRETERA} stroke="#BDB08A" strokeWidth="10" />
              <path d={CARRETERA} stroke="#FFFFFF" strokeWidth="7" />
            </g>
            <path className="mapa__ruta" d={CARRETERA} />

            {/* Tejados de Lécera y de Belchite */}
            <g fill="#D98B5F">
              <rect x="34" y="226" width="8" height="7" rx="1" />
              <rect x="44" y="222" width="7" height="8" rx="1" />
              <rect x="36" y="236" width="9" height="7" rx="1" />
              <rect x="47" y="246" width="8" height="6" rx="1" />
              <rect x="36" y="247" width="7" height="7" rx="1" />
              <rect x="62" y="250" width="7" height="6" rx="1" />
              <rect x="164" y="66" width="8" height="7" rx="1" />
              <rect x="170" y="56" width="7" height="8" rx="1" />
              <rect x="162" y="76" width="9" height="7" rx="1" />
              <rect x="174" y="70" width="8" height="6" rx="1" />
              <rect x="146" y="70" width="7" height="7" rx="1" />
              <rect x="180" y="60" width="7" height="7" rx="1" />
            </g>

            {/* Destino: Belchite (con un aviso que late unas veces) */}
            <circle cx="158" cy="62" r="7" fill="#C8102E" opacity="0.45">
              <animate attributeName="r" from="7" to="18" dur="1.6s" begin="2s" repeatCount="6" />
              <animate attributeName="opacity" from="0.45" to="0" dur="1.6s" begin="2s" repeatCount="6" />
            </circle>
            <circle cx="158" cy="62" r="7" fill="#C8102E" stroke="#FFFFFF" strokeWidth="2.5" />
            <rect x="96" y="38" width="50" height="17" rx="8.5" fill="#FFFFFF" />
            <text className="mapa__pueblo" x="121" y="50" textAnchor="middle">
              Belchite
            </text>

            {/* Origen: Lécera */}
            <circle cx="58" cy="240" r="5" fill="#2B2B2B" stroke="#FFFFFF" strokeWidth="2" />
            <rect x="70" y="236" width="44" height="17" rx="8.5" fill="#FFFFFF" />
            <text className="mapa__pueblo" x="92" y="248" textAnchor="middle">
              Lécera
            </text>

            {/* El taxi recorre la carretera */}
            <g>
              <circle r="11" fill="#F2B705" stroke="#FFFFFF" strokeWidth="2.5" />
              <CarTaxiFront x="-7" y="-7" width="14" height="14" strokeWidth="2.2" color="#2B2B2B" />
              <animateMotion
                dur="9s"
                begin="0s"
                fill="freeze"
                calcMode="spline"
                keyPoints="0;0;1"
                keyTimes="0;0.3;1"
                keySplines="0 0 1 1; 0.45 0 0.25 1"
              >
                <mpath href="#carretera" />
              </animateMotion>
            </g>
          </svg>

          {/* Tarjeta inferior de la app */}
          <div className="hoja">
            <div className="hoja__tirador" />
            <p className="hoja__titulo">De Lécera a Belchite</p>
            <p className="hoja__detalle">Salida 9:00 · Llegada 9:20</p>
            <div className="hoja__taxista">
              <span className="hoja__avatar">J</span>
              <span>
                <strong>Jesús</strong>
                <br />
                Tu taxista de siempre
              </span>
            </div>
            <div className="hoja__boton">Ver mi viaje</div>
          </div>
        </div>
      </div>

      {/* Etiquetas flotantes alrededor del móvil */}
      <span className="chip chip--1">
        <CalendarClock size={20} strokeWidth={2} /> Martes 12 · 9:00
      </span>
      <span className="chip chip--2">
        <Accessibility size={20} strokeWidth={2} /> Taxi adaptado
      </span>
      <span className="chip chip--3">
        <Dog size={20} strokeWidth={2} /> Perro de asistencia, siempre
      </span>
    </div>
  );
}
