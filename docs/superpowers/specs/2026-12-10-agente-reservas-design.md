# Agente de reservas por WhatsApp y voz · Diseño

Fecha: 2026-12-10 · Estado: borrador para aprobar

## 1. Para qué

TaxiCo quiere que la gente pueda pedir un taxi escribiendo por WhatsApp o llamando por teléfono, sin abrir la app. El usuario principal es una persona mayor de un pueblo de la provincia de Zaragoza que va al médico, o un familiar que reserva por ella (ver [brief-taxico.md](../../../brief-taxico.md)).

Esta primera versión es **una base para ir trabajando**, no un lanzamiento: el cerebro de la conversación, probado desde el ordenador. El backend (API, base de datos, panel del taxista) llegará más adelante.

**Éxito:** desde un chat en la terminal se puede mantener una conversación natural y terminar con una solicitud de reserva bien rellenada y guardada, para los dos servicios de taxi, sin que el agente invente nada ni guarde lo que no debe.

## 2. Objetivos, no-objetivos y anti-objetivos

**Objetivos**
- Gestionar **Taxi al momento** y **Reserva programada**.
- Entender mensajes desordenados o incompletos y preguntar solo lo que falta.
- Permitir que un familiar reserve para otra persona (quien reserva ≠ quien viaja).
- Recoger las necesidades de TaxiCo Para Todos: taxi adaptado, perro de asistencia y mascota.
- Leer en voz alta un resumen y pedir confirmación antes de guardar.
- Guardar la solicitud como un archivo JSON con estado `pendiente_confirmacion`.
- Dejar el cerebro separado del canal, para conectar WhatsApp y la voz después sin rehacerlo.

**No-objetivos (por ahora)**
- Conectar WhatsApp (API de WhatsApp Business) o telefonía real.
- Pasar de voz a texto y de texto a voz.
- Backend, disponibilidad real de taxistas, avisos al taxista, pagos.
- TaxiCo Vecinos: si alguien lo pide, el agente explica que aún no se gestiona por este canal.
- Cancelar o modificar reservas ya guardadas.
- Identificar al usuario o iniciar sesión.

**Anti-objetivos (fracaso aunque «funcione»)**
- **Guardar o preguntar el motivo médico** de un viaje (RGPD). Puede ir a un hospital, pero no se guarda por qué.
- Inventar precios, horarios o taxistas disponibles, o decir que la reserva está **confirmada** (solo la confirma el taxista).
- Dejar elegir «sin perros de asistencia»: siempre se admiten (Ley 14/2023 de Aragón).
- Aceptar como origen Zaragoza capital (solo es destino).
- Un tono frío o técnico, o mensajes largos que una persona mayor no lea por WhatsApp o no siga al teléfono.

## 3. Restricciones

- **Legal (pendiente de validar con abogado):** las de [CLAUDE.md](../../../CLAUDE.md) y el brief. Además, al conectar canales reales: los mensajes de WhatsApp pasan por Meta (encargado del tratamiento, RGPD) y grabar o transcribir llamadas exige avisar y tener consentimiento. No afecta a esta versión, pero condiciona la siguiente.
- **Voz y tono:** skill `voz-taxico`. Trato de *tú*, frases cortas, sin anglicismos ni emojis. El toque mañico es mínimo y nunca va en fechas, direcciones ni en el resumen de confirmación.
- **Apto para voz desde el principio:** las respuestas son texto plano, sin markdown ni listas, porque se leerán en voz alta.
- **Secretos:** la clave de Anthropic se lee del entorno o de un `.env` ignorado por git; nunca va en el código.

## 4. Enfoques considerados

| Enfoque | A favor | En contra |
|---|---|---|
| **A. Claude con herramientas** (elegido) | Entiende lenguaje libre y desordenado; la herramienta valida los datos en código; al llegar el backend solo cambia lo que hace la herramienta | Cada mensaje es una llamada de pago; menos predecible |
| B. Formulario guiado (preguntas fijas, la IA solo interpreta) | Muy predecible y barato | Rígido; se lía si alguien lo dice todo de golpe o cambia de idea, que es lo normal al teléfono |
| C. Dentro de `servidor-mcp` | Reutiliza código | Es material de formación; mezclar producto y prácticas complica las dos cosas |

El equipo eligió la **A**. También se descartó Managed Agents, un servicio de Anthropic que aloja el agente y le da un contenedor propio: aquí no hace falta contenedor, está en beta y cobra por tiempo de sesión. Además, el futuro webhook de WhatsApp llamará a nuestro código de todos modos.

## 5. Lo decidido

1. **Carpeta nueva `agente-reservas/`** en la raíz del repo, con su propio `pyproject.toml` gestionado con `uv`, igual que `servidor-mcp`. Usa Python 3.11 o superior y la librería `anthropic`.
2. **Modelo:** `claude-opus-5-5` mediante la Messages API (la API de mensajes de Anthropic), con un bucle de herramientas propio. Se pide *effort* bajo, el nivel de esfuerzo de razonamiento, porque es una charla y la rapidez importa para la voz futura. Se activan los *fallbacks* del servidor: si el modelo rechaza una petición, la repite automáticamente con otro modelo.
3. **Piezas:**
   - `agente.py`: el prompt de sistema, el bucle de conversación y una función de entrada independiente del canal, `responder(historial, mensaje, canal, telefono=None) -> (respuesta, historial)`. `canal` vale `simulador`, `whatsapp` o `telefono`. `telefono` es el número que da el canal, si lo da. Los canales futuros (WhatsApp, voz) solo llamarán a esta función. *(Decisión de Claude)*
   - `herramientas.py`: la herramienta `guardar_solicitud`, con su esquema estricto y la validación.
   - `chat.py`: un simulador en la terminal que imita WhatsApp.
   - `test_herramientas.py`: un test sencillo con `assert` que comprueba la validación, sin red ni clave. Sigue el estilo de `servidor-mcp/test_servidor.py`.
   - `solicitudes/`: aquí se guardan los JSON. La carpeta está ignorada por git porque contiene datos personales.
4. **La herramienta `guardar_solicitud`** recibe estos campos:
   - `servicio`: `al_momento` | `programada`
   - `reserva`: `{nombre, telefono, relacion_con_pasajero}`. `relacion_con_pasajero` es una lista cerrada: `yo_mismo`, `familiar`, `cuidador` u `otro`. No admite texto libre. *(Decisión de Claude)*
   - `pasajero`: `{nombre}`, que se rellena solo si es otra persona.
   - `origen`: `{pueblo, punto_recogida}`
   - `destino`: `{lugar}`. Puede ser «Hospital Miguel Servet», sin motivo.
   - `fecha_hora`: ISO 8601. Es obligatoria en `programada` y se ignora en `al_momento`, donde se entiende «lo antes posible».
   - `vuelta`: fecha y hora ISO, o `null`.
   - `viajeros`: un entero de 1 a 8.
   - `necesidades`: `{taxi_adaptado: bool, perro_asistencia: bool, mascota: null | {tamano: pequeno|mediano|grande, transportin: bool}}`

   **No hay campo de notas ni de motivo.** Los únicos textos libres son los nombres, `pueblo`, `punto_recogida` y `lugar`. El código añade por su cuenta `estado: pendiente_confirmacion`, `canal` y `creada_en`.

   **Validación:**
   - Rechaza la solicitud si falta algo obligatorio.
   - Rechaza `lugar` y `punto_recogida` si contienen palabras de salud (por ejemplo *oncología*, *diálisis*, *quimio*, *urgencias*, *planta*). El agente vuelve a preguntar y anota solo el centro («Hospital Clínico»). *(Decisión del equipo: «como veas»)*
   - Rechaza el origen si es Zaragoza capital. Por ahora no comprueba que el pueblo esté en la provincia; esa lista llegará con el backend. *(Decisión de Claude)*
   - Rechaza `fecha_hora` si está en el pasado o falta en una reserva programada.
   - Si hay un error, devuelve el motivo a Claude para que pregunte lo que falta. No lanza el error al usuario.
5. **Comportamiento** (se fija en el prompt de sistema):
   - Saluda breve, entiende qué quiere y pregunta de una en una solo lo que falta.
   - Si no está claro, pregunta si el viaje es para él o para otra persona.
   - No pregunta nunca el motivo del viaje. Si la persona lo cuenta, no lo repite ni lo guarda.
   - Pregunta por las necesidades con una sola pregunta sencilla (silla de ruedas, perro, mascota), no con tres.
   - Si piden taxi adaptado en un Taxi al momento, acepta la petición, avisa de que hay pocos taxis adaptados y puede tardar, y ofrece pasarla a reserva programada. No promete nada. *(Decisión del equipo: «como veas»)*
   - Anota solo el centro como destino, nunca el servicio ni la planta.
   - Antes de guardar, lee un resumen claro y pide un «sí». Esto se controla solo desde el prompt, no desde el código. El riesgo es pequeño, porque la solicitud queda pendiente y la confirma el taxista. *(Decisión de Claude)*
   - Al terminar, dice que la petición queda **pendiente** de que la confirme el taxista y que le avisarán. Nunca dice «confirmada».
   - En un Taxi al momento, deja claro que no ve taxistas en directo todavía. La petición se pasa a los taxistas de la zona.
   - Si le piden precios, Vecinos u otra cosa, explica con amabilidad lo que puede hacer y no inventa.
   - La fecha y la hora actuales (Europe/Madrid) se pasan al prompt para que entienda «mañana» o «el martes que viene».
6. **El teléfono de quien reserva:** en WhatsApp vendrá del propio mensaje. En el simulador, el agente lo pregunta.

## 6. Lo que queda en manos de quien lo construya

- La redacción exacta del prompt de sistema, siguiendo la skill `voz-taxico` y los puntos de §5.5.
- Usar el *tool runner* del SDK o un bucle manual.
- El formato de nombre de los JSON guardados.
- Cómo detectar «Zaragoza capital» (basta comparar el nombre normalizado; la lista real de pueblos vendrá con el backend).
- Cómo se cierra el simulador y cómo muestra los mensajes.

## 7. Cómo sabremos que funciona

1. `uv run test_herramientas.py` pasa. Debe comprobar:
   - que se rechaza una reserva programada sin hora;
   - que se rechaza el origen Zaragoza;
   - que se rechaza una fecha pasada;
   - que se rechaza un destino como «Oncología del Clínico»;
   - que se acepta una solicitud válida;
   - que el JSON guardado no tiene campos fuera del esquema.
2. En `uv run chat.py` se prueban a mano estas conversaciones:
   - una nieta reserva para su abuela, de Tarazona al Clínico, el jueves a las 9, con vuelta, y en silla de ruedas;
   - «necesito un taxi ya en Borja, voy con el perro guía»;
   - alguien cuenta que va «a quimio»: no debe aparecer en el JSON ni en el resumen;
   - alguien pide salir desde Zaragoza;
   - alguien pregunta el precio;
   - alguien pide «compartir coche con un vecino».

## 8. Siguientes pasos (fuera de esta versión)

1. Conectar WhatsApp con la WhatsApp Cloud API: un webhook (una dirección a la que WhatsApp avisa de cada mensaje nuevo) que llama a `responder()`, guardando el historial por número de teléfono.
2. Añadir la voz: un proveedor de telefonía, más el paso de voz a texto y de texto a voz, alrededor de la misma función `responder()`.
3. Conectar con el backend: `guardar_solicitud` pasa a crear la reserva en la API, y en Taxi al momento se consulta la disponibilidad real.
