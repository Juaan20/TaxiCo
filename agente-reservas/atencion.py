"""ATENCIÓN: incidencias de pasajeros y familias. Resuelve lo sencillo y pasa lo serio a una persona del equipo."""
from datetime import datetime

import datos
from agente import bucle
from datos import NoSePuede
from herramientas import MADRID, _hay_salud
from taxista import _herramienta

TIPOS = ["taxi_no_ha_venido", "objeto_olvidado", "retraso", "queja", "hablar_con_persona", "otra"]
URGENTES = {"taxi_no_ha_venido", "hablar_con_persona"}  # van a una persona siempre, sin esperar

HERRAMIENTAS = [
    _herramienta("ver_mis_viajes", "Lista los viajes reservados con el teléfono de quien escribe."),
    _herramienta(
        "registrar_incidencia",
        "Apunta una incidencia. «taxi_no_ha_venido» y «hablar_con_persona» pasan al momento a una persona del equipo. "
        "En objeto_olvidado se avisa también al taxista. En la descripción, nunca datos de salud.",
        tipo={"type": "string", "enum": TIPOS},
        viaje_id={"type": ["string", "null"], "description": "El id del viaje de ver_mis_viajes, o null si no hay."},
        descripcion={"type": "string"},
    ),
    _herramienta("avisar_listo_vuelta", "Avisa al taxista de que el pasajero ya está listo para volver.",
                 viaje_id={"type": "string"}),
]


def prompt_sistema(ahora):
    return f"""Eres el servicio de atención de TaxiCo, los taxis de los pueblos de la provincia de Zaragoza. Hablas por WhatsApp o por chat con pasajeros y con sus familiares, muchos de ellos personas mayores.

Hoy es {datos.DIAS[ahora.weekday()]} {ahora:%Y-%m-%d}, son las {ahora:%H:%M}, hora de Madrid.

Cómo hablas
De tú, con calma y cariño, frases cortas, sin palabras en inglés. Texto plano: sin listas, sin negritas y sin emojis. Una sola pregunta cada vez. Fechas, horas y lugares siempre claros.

Qué haces
Mira sus viajes con ver_mis_viajes para saber de cuál habla.
Si el taxi no ha venido, no hagas más preguntas de las justas: registra la incidencia como taxi_no_ha_venido enseguida y di que una persona del equipo ya lo tiene y le va a llamar.
Si se ha dejado algo en el taxi, pregunta qué es y en qué viaje, y regístralo como objeto_olvidado. Se avisa al taxista.
Si dice que ya está listo para volver, usa avisar_listo_vuelta.
Si es algo serio, si la persona está nerviosa o pide hablar con alguien, registra hablar_con_persona.
Para quejas o retrasos, escucha, registra la incidencia y di que el equipo lo revisa.

Lo que nunca haces
Nunca prometes devoluciones de dinero, compensaciones ni horas concretas de llamada. Nunca preguntas ni apuntas el motivo del viaje ni datos de salud. No inventas datos de viajes ni de taxistas. Solo hablas de los viajes de quien escribe."""


def ejecutar(nombre, entrada, telefono, ahora, base=datos.BASE):
    """Hace la acción y devuelve el texto para el agente. Lanza NoSePuede si no se puede."""
    mios = {id: r for id, r in datos.reservas(base).items() if datos.mismo_telefono(r["reserva"]["telefono"], telefono)}
    if nombre == "ver_mis_viajes":
        return "\n".join(f"{id} ({r['estado']}): {datos.resumen(r)}" for id, r in mios.items()) or "No hay viajes con este teléfono."

    id = entrada["viaje_id"]
    if id is not None and id not in mios:
        raise NoSePuede("Ese viaje no es de este teléfono. Mira la lista con ver_mis_viajes.")
    r = mios.get(id)
    taxista = next((t for t in datos.taxistas(base) if r and t["id"] == r.get("taxista")), None)

    if nombre == "avisar_listo_vuelta":
        if r["estado"] != "confirmada" or not r["vuelta"] or taxista is None:
            raise NoSePuede("Ese viaje no tiene una vuelta confirmada con taxista.")
        datos.avisar(taxista["telefono"], f"{datos.quien(r)} ya te espera para volver desde {r['destino']['lugar']}.", ahora, base)
        return f"Avisado {taxista['nombre']}, el taxista."

    if _hay_salud(entrada["descripcion"]):
        raise NoSePuede("No apuntes datos de salud ni el motivo del viaje. Describe solo lo que ha pasado.")
    urgente = entrada["tipo"] in URGENTES
    datos.incidencia({**entrada, "telefono": telefono, "urgente": urgente}, ahora, base)
    if entrada["tipo"] == "objeto_olvidado" and taxista:
        datos.avisar(taxista["telefono"], f"En el viaje de {datos.quien(r)} {datos.cuando(r)} se han dejado esto en el taxi: "
                     f"{entrada['descripcion']}. Llama al {telefono} para devolverlo.", ahora, base)
        return f"Apuntado y avisado {taxista['nombre']}, el taxista. Llamará a este teléfono."
    return "Pasado a una persona del equipo, que llamará." if urgente else "Apuntado. El equipo lo revisa."


def responder(historial, mensaje, telefono, cliente=None, ahora=None, base=datos.BASE):
    """Un mensaje del pasajero o familiar entra; sale la respuesta y el historial nuevo. `telefono` lo da el canal."""
    ahora = ahora or datetime.now(MADRID)
    return bucle(historial, mensaje, prompt_sistema(ahora), HERRAMIENTAS,
                 lambda nombre, entrada: ejecutar(nombre, entrada, telefono, ahora, base), cliente)
