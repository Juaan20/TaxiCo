"""Lo que comparten los agentes: reservas, taxistas, incidencias y avisos, guardados como JSON en esta carpeta.
shortcut: archivos en disco y sin bloqueo entre procesos; cuando haya backend, esto pasa a su base de datos."""
import json
import re
from datetime import datetime
from pathlib import Path

BASE = Path(__file__).resolve().parent
DIAS = ("lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo")
MESES = ("enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto",
         "septiembre", "octubre", "noviembre", "diciembre")


class NoSePuede(ValueError):
    """La acción no se puede hacer. El texto va en español y se le devuelve al agente."""


def _leer(ruta):
    return json.loads(ruta.read_text(encoding="utf-8"))


def _escribir(ruta, contenido):
    ruta.parent.mkdir(exist_ok=True)
    ruta.write_text(json.dumps(contenido, ensure_ascii=False, indent=2), encoding="utf-8")


def reservas(base=BASE):
    """Todas las reservas, como {id: datos}. El id es el nombre del archivo, sin «.json»."""
    return {r.stem: _leer(r) for r in sorted((base / "solicitudes").glob("*.json"))}


def guardar_reserva(id, reserva, base=BASE):
    _escribir(base / "solicitudes" / f"{id}.json", reserva)


def taxistas(base=BASE):
    return _leer(base / "taxistas.json")


def guardar_taxistas(lista, base=BASE):
    _escribir(base / "taxistas.json", lista)


def _nuevo(carpeta, ahora, contenido):
    n = 1
    while (ruta := carpeta / f"{ahora:%Y%m%d-%H%M%S}-{n:03d}.json").exists():  # mismo segundo: no se pisan y se ordenan bien
        n += 1
    _escribir(ruta, contenido)
    return ruta


def avisar(telefono, texto, ahora, base=BASE):
    """Deja un mensaje listo para enviar.
    shortcut: se queda en avisos/; cuando haya WhatsApp, se envía desde aquí."""
    return _nuevo(base / "avisos", ahora, {"para": telefono, "texto": texto, "creado_en": ahora.isoformat()})


def incidencia(contenido, ahora, base=BASE):
    """Apunta una incidencia en incidencias/, la lista que revisa el equipo."""
    return _nuevo(base / "incidencias", ahora, {**contenido, "estado": "abierta", "creada_en": ahora.isoformat()})


def mismo_telefono(a, b):
    """Compara las últimas 9 cifras, para que «+34 600 00 00 00» y «600000000» cuenten igual."""
    return re.sub(r"\D", "", a)[-9:] == re.sub(r"\D", "", b)[-9:]


def cuando(reserva):
    """«el jueves 11 de diciembre a las 9:00», o «ahora» en un taxi al momento."""
    if not reserva["fecha_hora"]:
        return "ahora"
    f = datetime.fromisoformat(reserva["fecha_hora"])
    return f"el {DIAS[f.weekday()]} {f.day} de {MESES[f.month - 1]} a las {f.hour}:{f.minute:02d}"


def quien(reserva):
    return (reserva["pasajero"] or reserva["reserva"])["nombre"]


def resumen(reserva):
    """La carrera en una frase, para el taxista."""
    o, n = reserva["origen"], reserva["necesidades"]
    extras = [texto for activo, texto in (
        (n["taxi_adaptado"], "necesita taxi adaptado"),
        (n["perro_asistencia"], "va con perro de asistencia"),
        (n["mascota"], "lleva mascota"),
        (reserva["vuelta"], "con vuelta"),
    ) if activo]
    viajeros = f"{reserva['viajeros']} viajero{'s' if reserva['viajeros'] > 1 else ''}"
    return (f"{cuando(reserva).capitalize()}, de {o['punto_recogida']} ({o['pueblo']}) a {reserva['destino']['lugar']}. "
            f"Viaja {quien(reserva)}, {viajeros}{''.join(', ' + e for e in extras)}.")
