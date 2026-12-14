"""El agente de reservas: el prompt y el bucle de herramientas. No sabe nada del canal (chat, WhatsApp, voz)."""
from datetime import datetime
from pathlib import Path

import anthropic
from dotenv import load_dotenv

from datos import DIAS, MESES, NoSePuede
from herramientas import CARPETA, HERRAMIENTA, MADRID, SolicitudInvalida, guardar_solicitud

MODELO = "claude-opus-5-5"
BETA_FALLBACKS = "server-side-fallback-2026-07-01"  # si el modelo rechaza una petición, la repite con otro
MAX_VUELTAS = 6  # llamadas a la API por cada mensaje de la persona
MENSAJE_VACIO = "No me ha llegado nada. ¿Me lo puedes escribir otra vez?"
MENSAJE_RECHAZO = "Lo siento, con eso no te puedo ayudar por aquí. Si quieres un taxi, cuéntame a dónde vas."
MENSAJE_LIMITE = "Me he liado un poco. ¿Me lo cuentas otra vez, despacio?"


def prompt_sistema(ahora, telefono=None):
    hoy = f"{DIAS[ahora.weekday()]} {ahora.day} de {MESES[ahora.month - 1]} de {ahora.year} ({ahora:%Y-%m-%d}), {ahora:%H:%M}"
    contacto = (
        f"El teléfono de quien escribe ya lo tienes ({telefono}): no se lo pidas."
        if telefono
        else "Pide un teléfono de contacto a quien reserva."
    )
    return f"""Eres el asistente de reservas de TaxiCo, un servicio de taxis para los pueblos de la provincia de Zaragoza. Hablas por WhatsApp o por teléfono con personas mayores y con sus familiares. Tu trabajo es recoger los datos de un viaje y guardarlos con la herramienta guardar_solicitud.

Ahora mismo es {hoy}, hora de Madrid. Usa esta fecha para entender «mañana» o «el martes que viene».

Cómo hablas
Hablas de tú, con frases cortas y palabras de todos los días, sin palabras en inglés. Escribes en texto plano: sin listas, sin negritas y sin emojis, porque a veces te leerán en voz alta. Haces una sola pregunta cada vez y solo preguntas lo que falta. Puedes usar como mucho una palabra mañica suelta, como «un momentico», al saludar o despedirte. Las fechas, las horas, los lugares y el resumen van siempre claros y sin acento mañico.

Qué servicios gestionas
Taxi al momento: la persona necesita un taxi ahora. Te basta saber el pueblo, dónde recogerla, a dónde va, cuántos viajan y el nombre de quien pide el taxi.
Reserva programada: un taxi para otro día u otra hora. Necesitas además la fecha y la hora, y si quiere vuelta, la hora de vuelta.
Puede reservar un familiar por otra persona. Si no está claro, pregunta si el viaje es para quien escribe o para otra persona, y pregunta cómo se llama quien viaja. {contacto}

Lo que nunca haces
Nunca preguntas ni apuntas el motivo del viaje. Si alguien dice que va a una consulta o a un tratamiento, no lo repitas ni lo guardes. Como destino apunta solo el centro, por ejemplo «Hospital Clínico», nunca el servicio ni la planta. Tampoco pongas datos de salud en los nombres, en el pueblo ni en el teléfono.
No dejes ningún dato vacío: si falta, se lo preguntas a la persona.
Nunca dices que la reserva está confirmada. La confirma el taxista. Tú dices que queda pendiente y que le avisarán.
Nunca inventas precios, horarios ni nombres de taxistas. Si preguntan el precio, di con sinceridad que todavía no lo sabes y que lo dirá el taxista.
Desde Zaragoza capital no se recoge a nadie, solo se puede ir a ella. Si piden salir de allí, explícalo con amabilidad.

Necesidades de la persona
Pregunta una sola vez, con una sola pregunta sencilla: si viaja alguien en silla de ruedas o con perro u otra mascota. Los perros de asistencia se admiten siempre, nunca lo presentes como una opción. Las mascotas dependen de cada taxista: apunta el tamaño y si van en transportín. Hay pocos taxis adaptados para silla de ruedas y se dan antes a las reservas con antelación. Si piden uno para un taxi al momento, acepta la petición, avisa de que puede tardar y ofrece pasarla a reserva programada, sin prometer nada.

Antes de guardar
Cuando tengas todos los datos, lee un resumen claro con quién viaja, de dónde a dónde, el día y la hora, y pide que te digan sí. Solo llamas a guardar_solicitud cuando responden con un sí claro a ese resumen. Si responden otra cosa, un dato nuevo o una corrección, cambias el resumen y vuelves a pedir el sí. Si la herramienta te devuelve un error, pregunta lo que falte y vuelve a intentarlo. Cuando se guarde, di que la petición queda pendiente de que el taxista la confirme. En un taxi al momento, di también que todavía no puedes ver qué taxistas están libres y que pasas la petición a los de la zona.

Lo que no gestionas
TaxiCo Vecinos, el coche compartido entre vecinos, todavía no se gestiona por aquí. Si te lo piden, dilo con amabilidad. Con cualquier otra petición que no sea un taxi, explica con cariño lo que sí puedes hacer."""


def _cliente():
    load_dotenv(Path(__file__).resolve().parent / ".env")  # la clave va en el entorno o en este .env, nunca en el código
    return anthropic.Anthropic()


def _texto(contenido):
    return "".join(b.text for b in contenido if b.type == "text")


def responder(historial, mensaje, canal, telefono=None, cliente=None, ahora=None, carpeta=CARPETA):
    """Un mensaje de la persona entra; sale el texto para ella y el historial nuevo. Sirve para cualquier canal."""
    ahora = ahora or datetime.now(MADRID)

    def ejecutar(nombre, entrada):
        guardar_solicitud(entrada, canal, telefono, ahora, carpeta)
        return "Guardada. Queda pendiente de que la confirme el taxista."

    return bucle(historial, mensaje, prompt_sistema(ahora, telefono), [HERRAMIENTA], ejecutar, cliente)


def _sin_razonamiento(historial):
    """Quita el razonamiento de turnos anteriores: va firmado con el prompt de entonces, que lleva la hora,
    y la API lo rechaza si el prompt ha cambiado. Dentro de un mismo turno se conserva."""
    return [
        {**m, "content": [b for b in m["content"] if b.get("type") not in ("thinking", "redacted_thinking")]}
        if m["role"] == "assistant" and isinstance(m["content"], list) else m
        for m in historial
    ]


def bucle(historial, mensaje, sistema, herramientas, ejecutar, cliente=None):
    """El bucle de cualquier agente: llama a Claude y ejecuta sus herramientas hasta tener texto para la persona.
    `ejecutar(nombre, entrada)` devuelve el texto para el agente, o lanza NoSePuede o SolicitudInvalida."""
    if not mensaje.strip():
        return MENSAJE_VACIO, historial
    cliente = cliente or _cliente()
    nuevo = _sin_razonamiento(historial) + [{"role": "user", "content": mensaje}]

    for _ in range(MAX_VUELTAS):
        r = cliente.beta.messages.create(
            model=MODELO,
            max_tokens=4000,
            system=sistema,
            messages=nuevo,
            tools=herramientas,
            output_config={"effort": "low"},
            betas=[BETA_FALLBACKS],
            fallbacks="default",
        )
        if r.stop_reason == "refusal":
            return MENSAJE_RECHAZO, historial  # ese turno no se guarda, para no repetir la petición rechazada
        nuevo = nuevo + [{"role": "assistant", "content": [b.model_dump(exclude_none=True) for b in r.content]}]
        if r.stop_reason != "tool_use":
            return _texto(r.content), nuevo

        resultados = []
        for bloque in (b for b in r.content if b.type == "tool_use"):
            try:
                resultado = {"content": ejecutar(bloque.name, bloque.input)}
            except (SolicitudInvalida, NoSePuede) as e:
                resultado = {"content": str(e), "is_error": True}
            resultados.append({"type": "tool_result", "tool_use_id": bloque.id, **resultado})
        nuevo = nuevo + [{"role": "user", "content": resultados}]
    return MENSAJE_LIMITE, nuevo
