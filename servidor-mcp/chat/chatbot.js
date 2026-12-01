/* Chatbot de la landing: una esfera abajo a la derecha que abre un chat con vuestro RAG.

   Para ponerlo en vuestra web, añadid estas dos líneas antes de </body> (ajustad la ruta si vuestro HTML no está en la raíz):
     <link rel="stylesheet" href="servidor-mcp/chat/chatbot.css">
     <script src="servidor-mcp/chat/chatbot.js" defer></script>

   Y para que responda de verdad, encended el servidor del chat (en la terminal, dentro de servidor-mcp/):
     uv run chat/servidor_chat.py

   Los colores se cambian arriba del todo en chatbot.css. */

// ===== Textos: cambiadlos para vuestra startup =====
const IAX = {
  nombre: "Asistente de TaxiCo",
  subtitulo: "Responde con nuestro manual y te dice de dónde lo saca",
  saludo: "Hola, soy el asistente de TaxiCo. Pregúntame lo que quieras sobre nuestros taxis o TaxiCo Vecinos. Te respondo con nuestro manual y te digo de dónde sale cada cosa.",
  sugerencias: ["¿En qué pueblos estáis?", "¿Puedo ir con mi perro guía?", "¿Cómo funciona TaxiCo Vecinos?"],
  servidor: "http://127.0.0.1:8787/preguntar",
};

// Dibujo del asistente: un robot al volante de un taxi de TaxiCo, de frente, con el letrero y la «T» del logo.
const TAXI_ROBOT = (clase) => `
<svg class="${clase}" viewBox="0 0 120 120" aria-hidden="true">
  <defs>
    <linearGradient id="iaxt-chapa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD84D"/><stop offset=".55" stop-color="#F2B705"/><stop offset="1" stop-color="#C48A00"/></linearGradient>
    <linearGradient id="iaxt-cristal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6F8DA6"/><stop offset="1" stop-color="#1D2B37"/></linearGradient>
    <radialGradient id="iaxt-faro" cx=".4" cy=".4" r=".65"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#FFF3C4"/><stop offset="1" stop-color="#D9AE3F"/></radialGradient>
    <linearGradient id="iaxt-metal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F7F9FB"/><stop offset="1" stop-color="#9FABB6"/></linearGradient>
    <radialGradient id="iaxt-ojo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#EFFFFF"/><stop offset=".45" stop-color="#4FE3F0"/><stop offset="1" stop-color="#0A8597"/></radialGradient>
    <pattern id="iaxt-cuadros" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#FAF7F0"/><rect width="2.5" height="2.5" fill="#2B2B2B"/><rect x="2.5" y="2.5" width="2.5" height="2.5" fill="#2B2B2B"/></pattern>
    <clipPath id="iaxt-luna"><path d="M39 53 L44.5 32.5 Q45.5 30 48 30 H72 Q74.5 30 75.5 32.5 L81 53 Z"/></clipPath>
  </defs>
  <ellipse cx="60" cy="105" rx="46" ry="5.5" fill="#000" opacity=".22"/>
  <rect x="20" y="84" width="18" height="19" rx="5" fill="#1B1B1B"/>
  <rect x="82" y="84" width="18" height="19" rx="5" fill="#1B1B1B"/>
  <rect x="9" y="50" width="13" height="8" rx="3" fill="url(#iaxt-chapa)" stroke="#8A6200" stroke-width=".8"/>
  <rect x="98" y="50" width="13" height="8" rx="3" fill="url(#iaxt-chapa)" stroke="#8A6200" stroke-width=".8"/>
  <path d="M33 55 L40 30 Q41.5 25.5 46 25.5 H74 Q78.5 25.5 80 30 L87 55 Z" fill="url(#iaxt-chapa)" stroke="#946A00" stroke-width="1"/>
  <path d="M39 53 L44.5 32.5 Q45.5 30 48 30 H72 Q74.5 30 75.5 32.5 L81 53 Z" fill="url(#iaxt-cristal)"/>
  <g clip-path="url(#iaxt-luna)">
    <line x1="60" y1="37" x2="60" y2="33.5" stroke="#9FABB6" stroke-width="1.2"/>
    <circle cx="60" cy="32.6" r="1.9" fill="#C8102E"/>
    <rect x="45.5" y="42" width="3.2" height="6.5" rx="1.5" fill="#8794A0"/>
    <rect x="71.3" y="42" width="3.2" height="6.5" rx="1.5" fill="#8794A0"/>
    <rect x="48" y="36.5" width="24" height="16" rx="6" fill="url(#iaxt-metal)" stroke="#6C7884" stroke-width=".8"/>
    <rect x="50.6" y="40.3" width="18.8" height="7.4" rx="3.7" fill="#17222B"/>
    <circle cx="55.8" cy="44" r="2.3" fill="url(#iaxt-ojo)"/>
    <circle cx="64.2" cy="44" r="2.3" fill="url(#iaxt-ojo)"/>
    <path d="M56.5 49.6 Q60 51.6 63.5 49.6" fill="none" stroke="#6C7884" stroke-width="1" stroke-linecap="round"/>
    <path d="M42 60 Q44 53.5 51 53 H69 Q76 53.5 78 60 Z" fill="url(#iaxt-metal)"/>
    <ellipse cx="60" cy="54" rx="10" ry="3.2" fill="none" stroke="#111" stroke-width="2"/>
  </g>
  <path d="M45.5 31.5 L51 31.5 L42.5 53 L39 53 Z" fill="#fff" opacity=".18"/>
  <rect x="43" y="14.5" width="34" height="11.5" rx="3" fill="#2B2B2B" stroke="#111" stroke-width=".8"/>
  <circle cx="49.5" cy="20.2" r="3.7" fill="#F2B705"/>
  <text x="49.5" y="22.2" font-size="5.4" font-weight="800" text-anchor="middle" fill="#2B2B2B" font-family="Inter, system-ui, sans-serif">T</text>
  <text x="64.5" y="22.1" font-size="5.6" font-weight="700" text-anchor="middle" fill="#F2B705" font-family="Inter, system-ui, sans-serif">TaxiCo</text>
  <path d="M16 62 Q16 54 24 53 H96 Q104 54 104 62 V86 Q104 91 99 91 H21 Q16 91 16 86 Z" fill="url(#iaxt-chapa)" stroke="#946A00" stroke-width="1"/>
  <rect x="18" y="56.5" width="84" height="5" fill="url(#iaxt-cuadros)"/>
  <ellipse cx="29" cy="71" rx="8" ry="6" fill="url(#iaxt-faro)" stroke="#8A6200" stroke-width=".8"/>
  <ellipse cx="91" cy="71" rx="8" ry="6" fill="url(#iaxt-faro)" stroke="#8A6200" stroke-width=".8"/>
  <circle cx="60" cy="68.5" r="5.2" fill="#2B2B2B"/>
  <text x="60" y="71.2" font-size="7.4" font-weight="800" text-anchor="middle" fill="#F2B705" font-family="Inter, system-ui, sans-serif">T</text>
  <rect x="42" y="75" width="36" height="8.5" rx="3" fill="#2B2B2B"/>
  <path d="M46 77.6 H74 M46 80.4 H74" stroke="#5A5A5A" stroke-width=".9"/>
  <rect x="17.5" y="85" width="85" height="6" rx="3" fill="#3A3A3A"/>
  <path d="M22 55.5 Q60 51.8 98 55.5" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.2"/>
</svg>`;

// Pregunta al servidor del chat. Devuelve { texto, citas }: si citas está vacío, es un «no lo sé».
async function responder(pregunta) {
  try {
    const r = await fetch(IAX.servidor, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pregunta }),
    });
    const datos = await r.json();
    if (!r.ok) throw new Error(datos.error || `el servidor respondió ${r.status}`);
    return datos;
  } catch (err) {
    console.error("Chatbot:", err);
    const texto = err instanceof TypeError
      ? "No puedo conectar con el asistente. Encended el servidor del chat: uv run chat/servidor_chat.py, dentro de servidor-mcp/."
      : `Algo ha fallado en el servidor del chat: ${err.message}`;
    return { texto, citas: [] };
  }
}

(() => {
  const raiz = document.createElement("div");
  raiz.className = "iax";
  raiz.innerHTML = `
    <button class="iax-orbe" popovertarget="iax-panel" aria-label="Abrir o cerrar el asistente">
      ${TAXI_ROBOT("iax-abrir")}
      <svg class="iax-cerrar" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
    </button>
    <section id="iax-panel" class="iax-panel" popover aria-labelledby="iax-titulo">
      <header class="iax-cabecera">
        <span class="iax-mini" aria-hidden="true">${TAXI_ROBOT("iax-mini-taxi")}</span>
        <div><h2 id="iax-titulo"></h2><p></p></div>
      </header>
      <div class="iax-mensajes" aria-live="polite"></div>
      <div class="iax-sugerencias"></div>
      <form class="iax-caja">
        <input placeholder="Escribe tu pregunta" aria-label="Tu pregunta" autocomplete="off">
        <button aria-label="Enviar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button>
      </form>
      <p class="iax-pie">Si no está en el manual, te lo dice</p>
    </section>`;
  document.body.append(raiz);

  const panel = raiz.querySelector(".iax-panel");
  const lista = panel.querySelector(".iax-mensajes");
  const input = panel.querySelector("input");
  const sug = panel.querySelector(".iax-sugerencias");
  const nuevo = (tag, props) => Object.assign(document.createElement(tag), props);
  panel.querySelector("h2").textContent = IAX.nombre;
  panel.querySelector(".iax-cabecera p").textContent = IAX.subtitulo;

  function pinta(clase, texto, citas = []) {
    const m = nuevo("div", { className: `iax-msg ${clase}`, textContent: texto });
    if (citas.length) {
      const c = nuevo("div", { className: "iax-citas" });
      citas.forEach((t, i) => {
        const chip = nuevo("span", { className: "iax-cita", textContent: t });
        chip.prepend(nuevo("b", { textContent: i + 1 }));
        c.append(chip);
      });
      m.append(c);
    }
    lista.append(m);
    lista.scrollTop = lista.scrollHeight;
    return m;
  }

  async function envia(texto) {
    if (!texto.trim()) return;
    sug.hidden = true;
    pinta("yo", texto);
    const espera = pinta("bot", "");
    espera.innerHTML = '<span class="iax-escribe" aria-label="Escribiendo"><i></i><i></i><i></i></span>';
    const r = await responder(texto);
    espera.remove();
    pinta(r.citas.length ? "bot" : "bot nolose", r.texto, r.citas);
  }

  pinta("bot", IAX.saludo);
  IAX.sugerencias.forEach(s => sug.append(nuevo("button", { type: "button", textContent: s, onclick: () => envia(s) })));
  panel.querySelector("form").onsubmit = e => { e.preventDefault(); envia(input.value); input.value = ""; };
  panel.addEventListener("toggle", e => e.newState === "open" && input.focus());
})();
