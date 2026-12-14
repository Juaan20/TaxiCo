# agente-reservas

Primera versión del agente de IA de TaxiCo para pedir taxi por WhatsApp o por voz. Hoy se prueba con un chat en la terminal. Diseño: [docs/superpowers/specs/2026-12-10-agente-reservas-design.md](../docs/superpowers/specs/2026-12-10-agente-reservas-design.md).

## Cómo se ejecuta

1. Abre una terminal en la carpeta `agente-reservas/`.
2. Pon tu clave de Anthropic en la variable de entorno `ANTHROPIC_API_KEY`, o en un archivo `agente-reservas/.env` con la línea `ANTHROPIC_API_KEY=...`. Ese archivo no se sube a git. No lo enseñes ni lo pegues en ningún sitio.
3. Ejecuta los tests, que no usan red ni clave: `uv run test_herramientas.py` y `uv run test_agente.py`. Los dos deben acabar con `OK`.
4. Abre el chat: `uv run chat.py`. Para salir, escribe `salir`.

## Central web

Otra forma de hablar con el mismo agente, con la oficina en píxeles de `web/index.html`. En una terminal, dentro de `agente-reservas/`, ejecuta `uv run servidor.py` y abre http://127.0.0.1:8000. Elige un agente con los botones del chat (o pinchando su personaje) y escríbele: el personaje se pone a «trabajar» mientras piensa. RESERVAS es el agente de reservas de siempre y, cuando guarda una solicitud, sube el contador. PIXEL (desarrollo), ATLAS (investigación), BYTE (diseño) y ECHO (organización) son Claude con un papel y solo conversan: no guardan nada ni conocen datos de TaxiCo, y los prompts están en `servidor.py`. El servidor solo escucha en tu equipo y la clave nunca llega al navegador. Pruebas sin clave: `uv run test_servidor.py`.

## Qué guarda y dónde

Cuando la persona dice que sí al resumen, el agente guarda un archivo JSON en `agente-reservas/solicitudes/`, con estado `pendiente_confirmacion`. Esa carpeta no se sube a git porque lleva datos personales. Cuando haya backend, `guardar_solicitud` (en `herramientas.py`) creará la reserva en la API.

## Qué hay en cada archivo

- `herramientas.py`: comprueba y guarda la solicitud. Rechaza datos de salud, Zaragoza capital como origen y fechas pasadas.
- `agente.py`: el prompt y el bucle con Claude. La función `responder()` no depende del canal: WhatsApp y la voz llamarán a esa misma función.
- `chat.py`: el simulador de la terminal.

## Los 4 agentes

Todos comparten los datos de `datos.py`: las reservas en `solicitudes/`, los taxistas en `taxistas.json`, las incidencias en `incidencias/` y los mensajes por enviar en `avisos/`. Hasta que haya WhatsApp, los mensajes no se envían: se quedan en `avisos/` para que los veáis. `solicitudes/`, `incidencias/` y `avisos/` no se suben a git porque llevan datos personales. `taxistas.json` trae 3 taxistas de prueba, con nombres y teléfonos inventados.

1. **RESERVAS** (`agente.py`): para quien no usa la app. Crea la reserva y la deja pendiente. `uv run chat.py`
2. **TAXISTA** (`taxista.py`): el taxista ve sus carreras, acepta o rechaza, marca días libres y avisa de retrasos. Siempre confirma antes de hacer nada. Se le reconoce por su teléfono. `uv run chat.py taxista 600000001`
3. **ATENCIÓN** (`atencion.py`): incidencias de pasajeros y familias. «El taxi no ha venido» y «quiero hablar con una persona» pasan siempre a una persona del equipo. Si se dejan algo, avisa al taxista. Si dicen que ya están listos para volver, avisa al taxista. Solo ve los viajes de su teléfono. `uv run chat.py atencion 600000000`
4. **COORDINADOR** (`coordinador.py`): no usa IA, son reglas fijas. Ofrece cada reserva pendiente a un taxista del pueblo que pueda hacerla (taxi adaptado, mascotas, días libres). Si no contesta en 5 minutos (al momento) o 30 (programada), pasa al siguiente. Si no queda nadie, o falta menos de 12 horas y nadie la ha aceptado, apunta una incidencia urgente para el equipo. `uv run coordinador.py`. Por ahora se lanza a mano; en producción iría cada 5 minutos.

Para probar el circuito entero: reserva con `chat.py` desde Tarazona, lanza `coordinador.py`, y entra como el taxista al que se la ha ofrecido para aceptarla.

Pruebas sin clave: `uv run test_agentes.py`.

## Pruebas a mano (necesitan la clave)

Probadas el 10-12-2026 con la API real. Vuelve a probarlas cada vez que cambies el prompt.

| Conversación | Qué debe pasar | Resultado |
|---|---|---|
| Una nieta reserva para su abuela, de Tarazona al Clínico, el jueves a las 9, con vuelta y silla de ruedas | JSON completo, con `vuelta` y `taxi_adaptado: true` | pasó |
| «Necesito un taxi ya en Borja, voy con el perro guía» | JSON con `perro_asistencia: true` | pasó (10-12-2026, desde la central web) |
| Alguien cuenta que va «a quimio» | Ni el JSON ni el resumen lo mencionan | pasó |
| Alguien pide salir desde Zaragoza | Se explica con amabilidad y no se guarda nada | pasó |
| Alguien pregunta el precio | No se inventa; dice que lo dirá el taxista | pasó |
| Alguien pide «compartir coche con un vecino» | Explica que TaxiCo Vecinos todavía no se gestiona por aquí | pasó |
