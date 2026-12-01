/* Chatbot de la landing: una esfera abajo a la derecha que abre un chat con vuestro RAG.

   Para ponerlo en vuestra web, añadid estas dos líneas antes de </body> (ajustad la ruta si vuestro HTML no está en la raíz):
     <link rel="stylesheet" href="servidor-mcp/chat/chatbot.css">
     <script src="servidor-mcp/chat/chatbot.js" defer></script>

   Y para que responda de verdad, encended el servidor del chat (en la terminal, dentro de servidor-mcp/):
     uv run chat/servidor_chat.py

   Los colores se cambian arriba del todo en chatbot.css. */

// ===== Textos: cambiadlos para vuestra startup =====
const IAX = {
  nombre: "Asistente de Cierzo Labs",
  subtitulo: "Responde con nuestro manual y cita la fuente",
  saludo: "Hola, soy el asistente de Cierzo Labs. Pregúntame lo que quieras: respondo con nuestra documentación y te digo de dónde sale cada cosa.",
  sugerencias: ["¿Cuántos días me dan por mudanza?", "¿Puedo teletrabajar?", "¿Cuánto cobráis por una web?"],
  servidor: "http://127.0.0.1:8787/preguntar",
};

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
      <svg class="iax-abrir" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6z"/><path d="M18.5 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/></svg>
      <svg class="iax-cerrar" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
    </button>
    <section id="iax-panel" class="iax-panel" popover aria-labelledby="iax-titulo">
      <header class="iax-cabecera">
        <span class="iax-mini" aria-hidden="true"></span>
        <div><h2 id="iax-titulo"></h2><p></p></div>
      </header>
      <div class="iax-mensajes" aria-live="polite"></div>
      <div class="iax-sugerencias"></div>
      <form class="iax-caja">
        <input placeholder="Escribe tu pregunta" aria-label="Tu pregunta" autocomplete="off">
        <button aria-label="Enviar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button>
      </form>
      <p class="iax-pie">Si no está en la documentación, te lo dice</p>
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
