/* ==========================================================
   TaxiCo · Animaciones
   1. Scroll suave (Lenis) y enlaces internos
   2. Títulos que aparecen palabra a palabra
   3. Bloques que aparecen al hacer scroll
   4. Texto que se ilumina según avanzas
   5. Burbuja que sigue al ratón con efecto muelle
   Si la persona ha pedido "reducir movimiento", no se anima nada
   y todo el contenido se ve desde el principio.
   ========================================================== */
(function () {
  "use strict";

  var html = document.documentElement;
  var reducir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // El mapa del móvil usa animación SVG: si hay que reducir movimiento,
  // se muestra directamente el final (el taxi ya en su destino).
  if (reducir) {
    document.querySelectorAll("svg").forEach(function (svg) {
      if (svg.pauseAnimations) {
        svg.pauseAnimations();
        svg.setCurrentTime(30);
      }
    });
    html.classList.remove("animado");
    return;
  }

  window.taxicoAnimado = true;
  html.classList.add("animado");

  /* ---------- 1. Scroll suave ---------- */
  var lenis = null;
  if (window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.12, smoothWheel: true });
    var bucle = function (tiempo) {
      lenis.raf(tiempo);
      requestAnimationFrame(bucle);
    };
    requestAnimationFrame(bucle);

    // Los enlaces a secciones de la misma página también van suaves
    document.addEventListener("click", function (e) {
      var enlace = e.target.closest('a[href*="#"]');
      if (!enlace) return;
      var url = new URL(enlace.href, location.href);
      if (url.pathname !== location.pathname || !url.hash) return;
      var destino = document.querySelector(url.hash);
      if (!destino) return;
      e.preventDefault();
      var cabecera = document.querySelector(".cabecera");
      var fija = cabecera && getComputedStyle(cabecera).position === "sticky";
      lenis.scrollTo(destino, { offset: fija ? -cabecera.offsetHeight - 16 : 0 });
      history.pushState(null, "", url.hash);
      // Llevar el foco al destino para quien navega con teclado o lector
      if (!destino.hasAttribute("tabindex")) destino.setAttribute("tabindex", "-1");
      destino.focus({ preventScroll: true });
    });
  }

  /* Parte un elemento en palabras (<span class="palabra">) sin tocar
     las etiquetas que tenga dentro */
  function partirEnPalabras(elemento) {
    var palabras = [];
    (function recorrer(nodo) {
      Array.prototype.slice.call(nodo.childNodes).forEach(function (hijo) {
        if (hijo.nodeType === 3) {
          var trozo = document.createDocumentFragment();
          hijo.textContent.split(/(\s+)/).forEach(function (texto) {
            if (!texto) return;
            if (/^\s+$/.test(texto)) {
              trozo.appendChild(document.createTextNode(texto));
              return;
            }
            var span = document.createElement("span");
            span.className = "palabra";
            span.textContent = texto;
            trozo.appendChild(span);
            palabras.push(span);
          });
          hijo.parentNode.replaceChild(trozo, hijo);
        } else if (hijo.nodeType === 1) {
          recorrer(hijo);
        }
      });
    })(elemento);
    return palabras;
  }

  /* ---------- 2. Títulos palabra a palabra ---------- */
  document.querySelectorAll("[data-palabras]").forEach(function (titulo) {
    partirEnPalabras(titulo).forEach(function (palabra, i) {
      palabra.style.transitionDelay = (0.15 + 0.05 * i).toFixed(2) + "s";
    });
    titulo.classList.add("partido");
  });

  /* ---------- 3. Aparición al hacer scroll ---------- */
  // Escalonado: cada bloque espera un poco más que el anterior de su grupo
  document.querySelectorAll(".aparece").forEach(function (el) {
    var hermanos = Array.prototype.filter.call(el.parentNode.children, function (h) {
      return h.classList.contains("aparece");
    });
    el.style.setProperty("--retardo", (hermanos.indexOf(el) * 0.08).toFixed(2) + "s");
  });

  var observador = new IntersectionObserver(
    function (entradas) {
      entradas.forEach(function (entrada) {
        if (!entrada.isIntersecting) return;
        entrada.target.classList.add("visible");
        observador.unobserve(entrada.target);
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
  );

  document.querySelectorAll(".aparece, [data-palabras]").forEach(function (el) {
    observador.observe(el);
  });

  /* ---------- 4. Texto que se ilumina con el scroll ---------- */
  var textosIluminados = Array.prototype.map.call(
    document.querySelectorAll("[data-ilumina]"),
    function (el) {
      el.classList.add("iluminable");
      return { el: el, palabras: partirEnPalabras(el) };
    }
  );

  function iluminar() {
    var alto = window.innerHeight;
    textosIluminados.forEach(function (t) {
      var caja = t.el.getBoundingClientRect();
      // 0 cuando el texto asoma por abajo, 1 cuando llega a la parte alta
      var avance = (alto * 0.85 - caja.top) / (caja.height + alto * 0.35);
      avance = Math.max(0, Math.min(1, avance));
      var n = t.palabras.length;
      t.palabras.forEach(function (palabra, i) {
        var luz = Math.max(0, Math.min(1, avance * n - i));
        palabra.style.opacity = (0.15 + 0.85 * luz).toFixed(3);
      });
    });
  }

  if (textosIluminados.length) {
    var pendiente = false;
    var pedirIluminar = function () {
      if (pendiente) return;
      pendiente = true;
      requestAnimationFrame(function () {
        pendiente = false;
        iluminar();
      });
    };
    window.addEventListener("scroll", pedirIluminar, { passive: true });
    window.addEventListener("resize", pedirIluminar);
    iluminar();
  }

  /* ---------- 5. Burbuja que sigue al ratón ---------- */
  var conRaton = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var zonas = document.querySelectorAll("[data-cursor]");

  if (conRaton && zonas.length) {
    var burbuja = document.createElement("div");
    burbuja.className = "burbuja";
    burbuja.setAttribute("aria-hidden", "true");
    document.body.appendChild(burbuja);

    // Muelle: rigidez 520, amortiguación 30, masa 0,4
    var RIGIDEZ = 520, AMORTIGUACION = 30, MASA = 0.4;
    var x = 0, y = 0, vx = 0, vy = 0, objX = 0, objY = 0;
    var anterior = 0, enMarcha = false;

    var paso = function (ahora) {
      var dt = Math.min((ahora - anterior) / 1000, 1 / 30);
      anterior = ahora;
      var ax = (-RIGIDEZ * (x - objX) - AMORTIGUACION * vx) / MASA;
      var ay = (-RIGIDEZ * (y - objY) - AMORTIGUACION * vy) / MASA;
      vx += ax * dt;
      vy += ay * dt;
      x += vx * dt;
      y += vy * dt;
      burbuja.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)";
      var quieta = Math.abs(x - objX) < 0.2 && Math.abs(y - objY) < 0.2 && Math.abs(vx) + Math.abs(vy) < 1;
      if (quieta && !burbuja.classList.contains("activa")) {
        enMarcha = false;
        return;
      }
      requestAnimationFrame(paso);
    };

    var arrancar = function () {
      if (enMarcha) return;
      enMarcha = true;
      anterior = performance.now();
      requestAnimationFrame(paso);
    };

    zonas.forEach(function (zona) {
      zona.addEventListener("mouseenter", function (e) {
        burbuja.textContent = zona.getAttribute("data-cursor");
        objX = x = e.clientX + 16;
        objY = y = e.clientY + 18;
        vx = vy = 0;
        burbuja.classList.add("activa");
        arrancar();
      });
      zona.addEventListener("mousemove", function (e) {
        objX = e.clientX + 16;
        objY = e.clientY + 18;
        arrancar();
      });
      zona.addEventListener("mouseleave", function () {
        burbuja.classList.remove("activa");
      });
    });
  }
})();
