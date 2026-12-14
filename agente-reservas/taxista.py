"""TAXISTA: el asistente del taxista por WhatsApp o audio. Acepta o rechaza carreras, marca días libres y avisa de retrasos."""
from datetime import date, datetime

import datos
from agente import bucle
from datos import NoSePuede
from herramientas import MADRID, _obj

_ID = {"type": "string", "description": "El id de la carrera, tal como sale en ver_carreras."}


def _herramienta(nombre_, explicacion_, **campos):
    return {"name": nombre_, "description": explicacion_, "input_schema": _obj(**campos), "strict": True}


HERRAMIENTAS = [
    _herramienta("ver_carreras", "Lista las carreras que te ofrecen ahora y las que ya has aceptado."),
    _herramienta("aceptar_carrera", "Acepta una carrera que te ofrecen. Solo cuando el taxista ha dicho sí al resumen.", id=_ID),
    _herramienta("rechazar_carrera", "Rechaza una carrera que te ofrecen. Se la pasamos a otro taxista.", id=_ID),
    _herramienta("marcar_dia_libre", "Apunta un día libre. Las carreras aceptadas de ese día pasan a otro taxista.",
                 fecha={"type": "string", "description": "AAAA-MM-DD"}),
    _herramienta("avisar_retraso", "Avisa al pasajero de que llegas tarde a una carrera aceptada.",
                 id=_ID, minutos={"type": "integer"}),
]


def prompt_sistema(taxista, ahora):
    return f"""Eres el asistente de TaxiCo para taxistas. Hablas por WhatsApp, a veces por audio, con {taxista['nombre']}, un taxista de la provincia de Zaragoza. Muchas veces va conduciendo: sé muy breve.

Hoy es {datos.DIAS[ahora.weekday()]} {ahora:%Y-%m-%d}, son las {ahora:%H:%M}, hora de Madrid.

Cómo hablas
De tú, de igual a igual, frases cortas, sin palabras en inglés. Texto plano: sin listas, sin negritas y sin emojis, porque te pueden leer en voz alta. Fechas, horas y lugares siempre claros.

Qué haces
Le dices qué carreras le ofrecen y cuáles tiene aceptadas, con ver_carreras. Aceptas o rechazas carreras, apuntas días libres y avisas al pasajero si llega tarde.

Antes de actuar
Antes de aceptar, rechazar, marcar un día libre o avisar de un retraso, di en una frase lo que vas a hacer y espera un sí claro. Un audio se puede entender mal: si dudas de la carrera, del día o de los minutos, pregunta. Si una herramienta da error, explícalo en pocas palabras.

Lo que nunca haces
No inventas carreras, precios ni datos de pasajeros. No hablas del motivo de ningún viaje. No cambias nada que no sea suyo."""


def _mia(reserva, yo):
    return reserva["estado"] == "confirmada" and reserva.get("taxista") == yo["id"]


def _ofrecida(reserva, yo):
    return reserva["estado"] == "pendiente_confirmacion" and (reserva.get("ofrecida_a") or {}).get("taxista") == yo["id"]


def ejecutar(nombre, entrada, yo, ahora, base=datos.BASE):
    """Hace la acción y devuelve el texto para el agente. Lanza NoSePuede si no se puede."""
    todas = datos.reservas(base)
    if nombre == "ver_carreras":
        lineas = [f"{id} ({'te la ofrecen' if _ofrecida(r, yo) else 'aceptada'}): {datos.resumen(r)}"
                  for id, r in todas.items() if _ofrecida(r, yo) or _mia(r, yo)]
        return "\n".join(lineas) or "No tienes carreras ofrecidas ni aceptadas."

    if nombre == "marcar_dia_libre":
        try:
            dia = date.fromisoformat(entrada["fecha"])
        except ValueError:
            raise NoSePuede("La fecha tiene que ir como AAAA-MM-DD.") from None
        if dia < ahora.date():
            raise NoSePuede("Ese día ya ha pasado.")
        taxistas = datos.taxistas(base)
        for t in taxistas:
            if t["id"] == yo["id"] and dia.isoformat() not in t["dias_libres"]:
                t["dias_libres"].append(dia.isoformat())
        datos.guardar_taxistas(taxistas, base)
        for id, r in todas.items():  # lo que le ofrecían ese día, al siguiente taxista
            if _ofrecida(r, yo) and (r["fecha_hora"] or r["creada_en"])[:10] == dia.isoformat():
                r |= {"ofrecida_a": None, "rechazada_por": r.get("rechazada_por", []) + [yo["id"]]}
                datos.guardar_reserva(id, r, base)
        sueltas = [(id, r) for id, r in todas.items()
                   if _mia(r, yo) and r["fecha_hora"] and r["fecha_hora"][:10] == dia.isoformat()]
        for id, r in sueltas:  # vuelven a pendientes y el coordinador busca otro taxista
            r |= {"estado": "pendiente_confirmacion", "taxista": None,
                  "rechazada_por": r.get("rechazada_por", []) + [yo["id"]]}
            datos.guardar_reserva(id, r, base)
            datos.avisar(r["reserva"]["telefono"], f"Ha habido un cambio: buscamos otro taxista para el viaje de {datos.quien(r)} "
                         f"{datos.cuando(r)}. Te avisamos en cuanto lo tengamos.", ahora, base)
        return f"Día libre apuntado. Carreras de ese día que pasan a otro taxista: {len(sueltas)}."

    r = todas.get(entrada["id"])
    if r is None:
        raise NoSePuede("No encuentro esa carrera. Mírala con ver_carreras.")
    if nombre in ("aceptar_carrera", "rechazar_carrera") and not _ofrecida(r, yo):
        raise NoSePuede("Esa carrera no te la están ofreciendo ahora mismo.")

    if nombre == "aceptar_carrera":
        r |= {"estado": "confirmada", "taxista": yo["id"], "ofrecida_a": None}
        o = r["origen"]
        datos.avisar(r["reserva"]["telefono"], f"¡Hecho! {yo['nombre']} recoge a {datos.quien(r)} {datos.cuando(r)} "
                     f"en {o['punto_recogida']}, {o['pueblo']}.", ahora, base)
        texto = "Aceptada. Hemos avisado a quien reservó."
    elif nombre == "rechazar_carrera":
        r |= {"ofrecida_a": None, "rechazada_por": r.get("rechazada_por", []) + [yo["id"]]}
        texto = "Rechazada. Se la ofrecemos a otro taxista."
    else:  # avisar_retraso
        if not _mia(r, yo):
            raise NoSePuede("Solo puedes avisar de retraso en una carrera que hayas aceptado.")
        if not 1 <= entrada["minutos"] <= 120:
            raise NoSePuede("Los minutos de retraso tienen que estar entre 1 y 120.")
        r["retraso_min"] = entrada["minutos"]
        datos.avisar(r["reserva"]["telefono"], f"{yo['nombre']}, el taxista de {datos.quien(r)}, llega unos "
                     f"{entrada['minutos']} minutos tarde. Perdona las molestias.", ahora, base)
        texto = "Avisado el pasajero."
    datos.guardar_reserva(entrada["id"], r, base)
    return texto


def responder(historial, mensaje, telefono, cliente=None, ahora=None, base=datos.BASE):
    """Un mensaje del taxista entra; sale la respuesta y el historial nuevo. Se le reconoce por su teléfono."""
    yo = next((t for t in datos.taxistas(base) if datos.mismo_telefono(t["telefono"], telefono)), None)
    if yo is None:
        return "No te encuentro como taxista de TaxiCo. Llama al equipo para darte de alta.", historial
    ahora = ahora or datetime.now(MADRID)
    return bucle(historial, mensaje, prompt_sistema(yo, ahora), HERRAMIENTAS,
                 lambda nombre, entrada: ejecutar(nombre, entrada, yo, ahora, base), cliente)
