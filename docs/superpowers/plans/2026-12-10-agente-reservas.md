# Agente de reservas por WhatsApp y voz · Plan de construcción

> **Para quien lo ejecute:** usa superpowers:subagent-driven-development (recomendado) o superpowers:executing-plans. Los pasos llevan casillas `- [ ]`. Los pasos de commit solo se hacen si el equipo lo pide.

**Objetivo:** un agente que, por chat en la terminal, recoge una solicitud de Taxi al momento o de Reserva programada y la guarda como JSON pendiente de confirmación.

**Arquitectura:** `herramientas.py` valida y guarda (sin red). `agente.py` lleva el prompt y el bucle de herramientas con la API de Claude y expone `responder()`, independiente del canal. `chat.py` es el simulador.

**Tech stack:** Python ≥ 3.11, `uv`, `anthropic` (≥2.14,<3), `python-dotenv`, `tzdata` (zonas horarias en Windows). Tests con `assert`, como `servidor-mcp/test_servidor.py`.

**Spec:** [docs/superpowers/specs/2026-12-10-agente-reservas-design.md](../specs/2026-12-10-agente-reservas-design.md)

## Global Constraints

- Modelo `claude-opus-5-5`, Messages API, `output_config={"effort": "low"}`. No se envía `thinking` ni `tool_choice` forzado (da 400 en este modelo).
- Fallbacks de servidor: `client.beta.messages.create(betas=["server-side-fallback-2026-07-01"], fallbacks="default", ...)`.
- Respuestas del agente en texto plano, sin markdown, sin emojis, trato de *tú*, frases cortas (skill `voz-taxico`; sin mañico en fechas, direcciones ni resumen).
- Ningún campo de «notas» o «motivo». Los únicos textos libres son nombres, `pueblo`, `punto_recogida` y `lugar`.
- Origen nunca Zaragoza capital. Los perros de asistencia se admiten siempre, sin forma de rechazarlos.
- Estado guardado siempre `pendiente_confirmacion`; el agente nunca dice «confirmada».
- Zona horaria `Europe/Madrid`. Viajeros de 1 a 8.
- Nunca leer ni mostrar `.env` ni claves. Los datos personales (`solicitudes/`) no se suben a git.

## Review Focus

1. Palabras de salud en mayúsculas o con tilde («ONCOLOGÍA», «Dialisis») deben rechazarse igual que en minúscula.
2. «Zaragoza», «zaragoza », «ZARAGOZA capital» como origen deben rechazarse; «Zaragoza» como destino debe aceptarse.
3. Fecha sin zona horaria se entiende como hora de Madrid; la de «ahora mismo» o pasada se rechaza en programada.
4. Una vuelta anterior a la ida se rechaza.
5. Una solicitud `al_momento` con `fecha_hora` rellena no falla: se ignora y se guarda sin ella.
6. Si la herramienta da error, el agente lo recibe como resultado con `is_error` y sigue la conversación; no se rompe el chat.
7. Si la respuesta termina en `refusal`, el usuario ve un mensaje amable fijo, no un error técnico.
8. Mensaje vacío o solo espacios: no se llama a la API.

---

### Task 1: Validación y guardado

**Files:**
- Create: `agente-reservas/pyproject.toml` (nombre `agente-reservas`, dependencias de arriba, `requires-python = ">=3.11"`)
- Create: `agente-reservas/herramientas.py`
- Create: `agente-reservas/test_herramientas.py`
- Modify: `.gitignore` (añadir `agente-reservas/.env`, `agente-reservas/.venv/`, `agente-reservas/solicitudes/`)

**Interfaces:**
- Produces:
  - `class SolicitudInvalida(ValueError)`: el mensaje va en español y dice qué falta o qué está mal.
  - `ESQUEMA: dict`: JSON Schema de entrada de `guardar_solicitud` con los campos de §5.4 del spec, `additionalProperties: false` y `required` en cada objeto. `relacion_con_pasajero` es un enum cerrado: `yo_mismo|familiar|cuidador|otro`.
  - `HERRAMIENTA: dict`: definición de herramienta para la API (`name="guardar_solicitud"`, descripción en español, `input_schema=ESQUEMA`, `strict=True`).
  - `validar(datos: dict, ahora: datetime) -> dict`: devuelve los datos normalizados o lanza `SolicitudInvalida`. `ahora` es un datetime con zona.
  - `guardar_solicitud(datos: dict, canal: str, telefono: str | None, ahora: datetime, carpeta: Path = CARPETA) -> Path`: valida, añade `estado`, `canal` y `creada_en`, escribe un JSON en `carpeta` y devuelve su ruta. Si `telefono` no es `None`, sustituye a `reserva.telefono`. `CARPETA` es `agente-reservas/solicitudes/`.

- [ ] **Step 1: Escribe los tests, que deben fallar.** En `test_herramientas.py`, con una `SOLICITUD_OK` programada válida (Tarazona → «Hospital Clínico», mañana a las 09:00, con vuelta) y `AHORA = datetime(2026, 12, 10, 12, 0, tzinfo=ZoneInfo("Europe/Madrid"))`. Un helper `error(fn, *a)` como el de `servidor-mcp/test_servidor.py`. Comprueba:
  - `guardar_solicitud(SOLICITUD_OK, "simulador", None, AHORA, tmp)` crea un JSON con `estado == "pendiente_confirmacion"`, `canal == "simulador"` y solo las claves del esquema más esas tres.
  - con `telefono="600111222"`, el JSON lleva ese teléfono.
  - `programada` sin `fecha_hora` → error que contiene «fecha».
  - `fecha_hora` pasada, y `fecha_hora` naive en el pasado de Madrid → error.
  - origen `"Zaragoza"`, `" ZARAGOZA capital "` → error; destino `"Zaragoza"` → válido.
  - destinos `"Oncología del Clínico"`, `"ONCOLOGIA"`, `"Diálisis"`, y punto de recogida `"planta 3"` → error; `"Hospital Clínico"` → válido.
  - `viajeros` 0 y 9 → error.
  - `vuelta` anterior a `fecha_hora` → error.
  - `al_momento` con `fecha_hora` rellena → se guarda sin `fecha_hora`.
  - un campo extra (`"motivo": "revisión"`) → error.

- [ ] **Step 2: Ejecuta y comprueba que falla.** En la terminal, dentro de `agente-reservas/`: `uv run test_herramientas.py`. Esperado: `ModuleNotFoundError` o fallo de assert.

- [ ] **Step 3: Implementa `herramientas.py`.** Normaliza texto con `unicodedata` (NFD, sin tildes, minúsculas, sin espacios sobrantes) para comparar palabras de salud (`oncolog`, `dialisis`, `quimio`, `urgencias`, `planta`, `cancer`, `radioterapia`) y «zaragoza». La validación es código a mano sobre el diccionario; no añadas `jsonschema`. Nombre de archivo: `YYYYMMDD-HHMMSS-<servicio>.json`.

- [ ] **Step 4: Ejecuta y comprueba que pasa.** `uv run test_herramientas.py` termina sin error e imprime `OK`.

- [ ] **Step 5 (solo si el equipo lo pide): commit.**
```bash
git add agente-reservas .gitignore
git commit -m "feat(agente-reservas): valida y guarda solicitudes de taxi"
```

---

### Task 2: El agente (prompt y bucle)

**Files:**
- Create: `agente-reservas/agente.py`
- Create: `agente-reservas/test_agente.py`

**Interfaces:**
- Consumes: `HERRAMIENTA`, `guardar_solicitud`, `SolicitudInvalida` de `herramientas.py`.
- Produces:
  - `prompt_sistema(ahora: datetime) -> str`: el prompt, con la fecha y hora de Madrid dentro (texto en español, voz TaxiCo, ver abajo).
  - `responder(historial: list[dict], mensaje: str, canal: str, telefono: str | None = None, cliente=None, ahora: datetime | None = None) -> tuple[str, list[dict]]`: devuelve el texto para el usuario y el historial actualizado. `cliente` y `ahora` existen para poder probarlo; por defecto, `anthropic.Anthropic()` y la hora real.
  - `MAX_VUELTAS = 6`: máximo de llamadas por mensaje.

- [ ] **Step 1: Escribe los tests con un cliente falso, que deben fallar.** En `test_agente.py`, un `ClienteFalso` con `beta.messages.create(**kw)` que devuelve respuestas preparadas (`SimpleNamespace` con `content`, `stop_reason`, `stop_details`). Comprueba:
  - respuesta de texto simple → `responder` devuelve ese texto y el historial crece en 2 mensajes.
  - respuesta con `tool_use` válido y luego texto → se crea el JSON (carpeta temporal) y el texto final se devuelve.
  - `tool_use` con un destino de salud → el siguiente mensaje enviado a la API contiene un `tool_result` con `is_error: True`, y no se crea ningún JSON.
  - `stop_reason == "refusal"` → texto fijo que no contiene «error» ni «refusal».
  - mensaje `"   "` → no llama al cliente y pide que escriba algo.
  - más de `MAX_VUELTAS` respuestas seguidas con `tool_use` → corta con un mensaje amable.
  - los argumentos de la llamada incluyen `model="claude-opus-5-5"`, `output_config={"effort": "low"}`, `fallbacks="default"`, el beta `server-side-fallback-2026-07-01` y `tools=[HERRAMIENTA]`.
  - `prompt_sistema(AHORA)` contiene la fecha de AHORA y las frases clave: «motivo», «pendiente», «no confirmada» o equivalente, y no contiene `**` ni emojis.

- [ ] **Step 2: Ejecuta y comprueba que falla.** `uv run test_agente.py` → fallo.

- [ ] **Step 3: Implementa `agente.py`.** Bucle manual: llama a `cliente.beta.messages.create`, y si `stop_reason == "tool_use"`, ejecuta `guardar_solicitud` y devuelve todos los `tool_result` en un solo mensaje de usuario (con `is_error: True` si lanza `SolicitudInvalida`). Para ello, añade `response.content` completo al historial. Carga `.env` con `python-dotenv` solo al crear el cliente por defecto. El prompt sigue §5.5 del spec punto por punto: saludo breve, preguntar de una en una, para quién es el viaje, nunca el motivo, necesidades en una sola pregunta, resumen y «sí» antes de guardar, queda pendiente del taxista, taxi adaptado al momento (avisar y ofrecer reserva), Vecinos no disponible, no inventar precios, sin markdown. Redáctalo con la skill `voz-taxico`.

- [ ] **Step 4: Ejecuta y comprueba que pasa.** `uv run test_agente.py` termina sin error e imprime `OK`.

- [ ] **Step 5: Comprueba la API de verdad (una vez, con permiso del equipo, gasta poco).** Con `ANTHROPIC_API_KEY` en el entorno o en `agente-reservas/.env` (no la leas ni la muestres), lanza `uv run python -c "from agente import responder; print(responder([], 'Hola', 'simulador')[0])"`. Esperado: un saludo en español. Si la API rechaza `fallbacks` o `effort`, corrige según la documentación y actualiza §5.2 del spec.

- [ ] **Step 6 (solo si el equipo lo pide): commit.**
```bash
git add agente-reservas
git commit -m "feat(agente-reservas): agente con herramienta y prompt de voz TaxiCo"
```

---

### Task 3: Simulador de chat y prueba a mano

**Files:**
- Create: `agente-reservas/chat.py`
- Create: `agente-reservas/README.md` (cómo ejecutar: terminal, carpeta `agente-reservas/`, `uv sync` y `uv run chat.py`; dónde se pone la clave sin enseñarla; qué guarda y dónde)

**Interfaces:**
- Consumes: `responder(historial, mensaje, canal, telefono=None)` de `agente.py`.

- [ ] **Step 1: Implementa `chat.py`.** Bucle con `input()` que llama a `responder(..., canal="simulador")` y escribe la respuesta. Termina con una línea vacía repetida o con `salir`. Captura `anthropic.APIConnectionError` y `anthropic.APIStatusError` y muestra un mensaje sencillo sin cerrar el chat.

- [ ] **Step 2: Prueba a mano las seis conversaciones de §7.2 del spec** y apunta el resultado en el README (una línea por conversación: pasó o no). Esperado:
  - La reserva de la nieta crea un JSON con todos los campos (y `vuelta`, y `taxi_adaptado: true`).
  - El taxi inmediato con perro guía crea un JSON con `perro_asistencia: true`.
  - «Voy a quimio» no deja ni rastro en el JSON ni en el resumen.
  - Salir de Zaragoza capital se explica con amabilidad y no se guarda.
  - El precio no se inventa.
  - Vecinos se explica como «aún no por aquí».

- [ ] **Step 3: Revisa los JSON de `solicitudes/` a ojo** y borra los de prueba antes de cualquier commit (la carpeta está ignorada por git, pero la limpieza evita sustos).

- [ ] **Step 4 (solo si el equipo lo pide): commit.**
```bash
git add agente-reservas
git commit -m "feat(agente-reservas): simulador de chat y README"
```

---

## Self-review

- **Cobertura del spec:** §5.1 y §5.3 (carpeta y piezas) → Tasks 1 a 3. §5.2 (modelo, effort, fallbacks) → Task 2 pasos 1, 3 y 5. §5.4 (herramienta y validación) → Task 1. §5.5 (comportamiento) → Task 2 prompt. §5.6 (teléfono) → `telefono` en `guardar_solicitud` y `responder`. §7 (pruebas) → tests de Tasks 1 y 2 más Task 3 paso 2. Los anti-objetivos (motivo médico, «confirmada», Zaragoza origen, perro de asistencia) tienen test o comprobación a mano.
- **Consistencia de nombres:** `guardar_solicitud`, `validar`, `SolicitudInvalida`, `HERRAMIENTA`, `responder`, `prompt_sistema`, `MAX_VUELTAS` se usan igual en todas las tareas.
- **Marcado como decisión mía:** `tzdata` como dependencia, el formato de nombre del JSON, la lista concreta de palabras de salud y `MAX_VUELTAS = 6`.
