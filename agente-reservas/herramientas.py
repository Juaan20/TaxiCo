"""La herramienta guardar_solicitud: comprueba lo que recoge el agente y lo guarda como JSON pendiente."""
import json
import re
import unicodedata
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

CARPETA = Path(__file__).resolve().parent / "solicitudes"
MADRID = ZoneInfo("Europe/Madrid")
MAX_VIAJEROS = 8
# Red de seguridad, no un filtro completo: el prompt es la primera barrera (no se guardan datos de salud, RGPD).
# shortcut: lista a mano, con algún falso positivo posible (el agente reintenta); cuando haya backend, valorar otra vía.
SALUD_SUBCADENAS = (
    "oncolog", "dialisis", "quimio", "radioterapia", "cancer", "urgencias", "psiqui", "salud mental", "rehabilit",
    "cardiolog", "neurolog", "hematolog", "urolog", "ginecolog", "reumatolog", "dermatolog", "traumatolog",
    "oftalmolog", "neumolog", "tratamiento",
)
SALUD_PALABRAS = re.compile(
    r"\b(uci|onco\w*|consulta)\b"  # «consultorio» (el del pueblo) no cuenta
    r"|\bplanta\s+(\d|primera|segunda|tercera|cuarta|quinta)"  # «planta 3», pero no «planta baja»
    r"|\b\d\w{0,2}\s+planta\b"  # «3ª planta»
)


class SolicitudInvalida(ValueError):
    """Algo falta o está mal. El texto va en español y se le devuelve al agente para que lo corrija."""


def _obj(**campos):
    return {"type": "object", "properties": campos, "required": list(campos), "additionalProperties": False}


_TEXTO = {"type": "string"}
_BOOL = {"type": "boolean"}


def _o_nulo(esquema):
    return {"anyOf": [esquema, {"type": "null"}]}


# Sin campo de notas ni de motivo, a propósito. Los rangos (viajeros) se comprueban en código.
ESQUEMA = _obj(
    servicio={"type": "string", "enum": ["al_momento", "programada"]},
    reserva=_obj(
        nombre=_TEXTO,
        telefono=_TEXTO,
        relacion_con_pasajero={"type": "string", "enum": ["yo_mismo", "familiar", "cuidador", "otro"]},
    ),
    pasajero=_o_nulo(_obj(nombre=_TEXTO)),
    origen=_obj(pueblo=_TEXTO, punto_recogida=_TEXTO),
    destino=_obj(lugar=_TEXTO),
    fecha_hora={"type": ["string", "null"]},
    vuelta={"type": ["string", "null"]},
    viajeros={"type": "integer"},
    necesidades=_obj(
        taxi_adaptado=_BOOL,
        perro_asistencia=_BOOL,
        mascota=_o_nulo(_obj(tamano={"type": "string", "enum": ["pequeno", "mediano", "grande"]}, transportin=_BOOL)),
    ),
)

HERRAMIENTA = {
    "name": "guardar_solicitud",
    "description": (
        "Guarda la solicitud de taxi cuando ya tienes todos los datos y la persona ha dicho que sí al resumen. "
        "Si falta algo o está mal, devuelve un error: pregunta lo que falte. "
        "Fecha y hora en formato AAAA-MM-DDTHH:MM, hora de Madrid. En Taxi al momento, fecha_hora va a null. "
        "En destino y punto de recogida pon solo el nombre del centro o del sitio. Nunca el motivo del viaje."
    ),
    "input_schema": ESQUEMA,
    "strict": True,
}

_TIPOS = {"string": str, "integer": int, "boolean": bool, "object": dict, "null": type(None)}


def _revisar(valor, esquema, ruta):
    """Comprueba la forma del dato contra ESQUEMA: campos que sobran o faltan, tipos y listas cerradas."""
    if "anyOf" in esquema:
        if valor is None:
            return
        esquema = next(e for e in esquema["anyOf"] if e["type"] == "object")
    tipos = esquema["type"] if isinstance(esquema["type"], list) else [esquema["type"]]
    if not any(isinstance(valor, _TIPOS[t]) and not (isinstance(valor, bool) and t == "integer") for t in tipos):
        raise SolicitudInvalida(f"El campo «{ruta}» no tiene el tipo correcto.")
    if "enum" in esquema and valor not in esquema["enum"]:
        raise SolicitudInvalida(f"El campo «{ruta}» solo admite: {', '.join(esquema['enum'])}.")
    if isinstance(valor, dict):
        prefijo = f"{ruta}." if ruta else ""
        for clave in sorted(valor.keys() - esquema["properties"].keys()):
            raise SolicitudInvalida(f"El campo «{prefijo}{clave}» no existe; no lo añadas.")
        for clave, sub in esquema["properties"].items():
            if clave not in valor:
                raise SolicitudInvalida(f"Falta el campo «{prefijo}{clave}».")
            _revisar(valor[clave], sub, f"{prefijo}{clave}")


def _normalizar(texto):
    sin_tildes = unicodedata.normalize("NFD", texto).encode("ascii", "ignore").decode()
    return " ".join(sin_tildes.lower().split())


def _hay_salud(texto):
    normal = _normalizar(texto)
    return any(s in normal for s in SALUD_SUBCADENAS) or bool(SALUD_PALABRAS.search(normal))


# Barrios rurales del municipio de Zaragoza: cuentan como Zaragoza capital (pendiente de validar con un abogado).
# shortcut: lista a mano de los 14 barrios rurales; si el ayuntamiento cambia la lista, actualizarla aquí.
BARRIOS_RURALES = (
    "alfocea", "casetas", "garrapinillos", "juslibol", "la cartuja baja", "cartuja baja", "montanana", "monzalbarba",
    "movera", "penaflor", "san gregorio", "san juan de mozarrifar", "torrecilla de valmadrid", "venta del olivar", "villarrapa",
)


def _es_zaragoza_capital(pueblo):
    palabras = re.findall(r"[a-z]+", _normalizar(pueblo))
    return bool(palabras) and (palabras[0] in {"zaragoza", "zgz", "saragossa"} or palabras[:3] == ["ciudad", "de", "zaragoza"])


def _es_barrio_rural(pueblo):
    texto = " ".join(re.findall(r"[a-z]+", _normalizar(pueblo)))
    texto = re.sub(r"^barrio (de )?", "", texto)
    return any(texto == b or texto.startswith(b + " ") for b in BARRIOS_RURALES)


def _fecha(texto, campo):
    try:
        fecha = datetime.fromisoformat(texto)
    except ValueError:
        raise SolicitudInvalida(f"El campo «{campo}» tiene que ir como AAAA-MM-DDTHH:MM.") from None
    return fecha if fecha.tzinfo else fecha.replace(tzinfo=MADRID)  # sin zona: hora de Madrid


def validar(datos, ahora, telefono=None):
    """Devuelve los datos normalizados, o lanza SolicitudInvalida. `ahora` lleva zona horaria.
    Un `telefono` que da el canal (WhatsApp) manda sobre el que haya dicho la persona."""
    _revisar(datos, ESQUEMA, "")
    solicitud = json.loads(json.dumps(datos))
    if telefono is not None:
        solicitud["reserva"]["telefono"] = telefono

    textos = {  # los campos de texto libre: ninguno vacío y ninguno con datos de salud
        "reserva.nombre": solicitud["reserva"]["nombre"],
        "origen.pueblo": solicitud["origen"]["pueblo"],
        "origen.punto_recogida": solicitud["origen"]["punto_recogida"],
        "destino.lugar": solicitud["destino"]["lugar"],
    }
    if solicitud["pasajero"]:
        textos["pasajero.nombre"] = solicitud["pasajero"]["nombre"]
    for campo, texto in {**textos, "reserva.telefono": solicitud["reserva"]["telefono"]}.items():
        if not texto.strip():
            raise SolicitudInvalida(f"El campo «{campo}» no puede ir vacío.")
    if not re.fullmatch(r"\+?\d{9,15}", re.sub(r"[\s.-]", "", solicitud["reserva"]["telefono"])):
        raise SolicitudInvalida("El teléfono tiene que ser solo un número, de 9 a 15 cifras.")
    if any(_hay_salud(texto) for texto in textos.values()):
        raise SolicitudInvalida(
            "Anota solo el nombre del centro o del sitio, sin servicio, planta ni motivo. "
            "No pongas datos de salud en ningún campo."
        )

    if _es_zaragoza_capital(solicitud["origen"]["pueblo"]):
        raise SolicitudInvalida("Zaragoza capital solo puede ser destino: no se recoge a nadie allí.")
    if _es_barrio_rural(solicitud["origen"]["pueblo"]):
        raise SolicitudInvalida("Ese sitio es un barrio rural de Zaragoza: cuenta como Zaragoza capital y no se recoge a nadie allí.")
    if not 1 <= solicitud["viajeros"] <= MAX_VIAJEROS:
        raise SolicitudInvalida(f"El número de viajeros tiene que estar entre 1 y {MAX_VIAJEROS}.")

    if solicitud["servicio"] == "programada":
        if not solicitud["fecha_hora"]:
            raise SolicitudInvalida("Falta la fecha y hora de la reserva programada.")
        ida = _fecha(solicitud["fecha_hora"], "fecha_hora")
        if ida < ahora:
            raise SolicitudInvalida("La fecha y hora ya están pasadas.")
        solicitud["fecha_hora"] = ida.astimezone(MADRID).isoformat()
    else:  # al momento: «lo antes posible», la fecha se ignora
        ida = ahora
        solicitud["fecha_hora"] = None

    if solicitud["vuelta"]:
        vuelta = _fecha(solicitud["vuelta"], "vuelta")
        if vuelta < ida:
            raise SolicitudInvalida("La vuelta no puede ser antes de la ida.")
        solicitud["vuelta"] = vuelta.astimezone(MADRID).isoformat()
    return solicitud


def guardar_solicitud(datos, canal, telefono, ahora, carpeta=CARPETA):
    """Valida y escribe el JSON en `carpeta`. Devuelve la ruta. Un teléfono del canal manda sobre el dicho."""
    solicitud = validar(datos, ahora, telefono)
    solicitud |= {"estado": "pendiente_confirmacion", "canal": canal, "creada_en": ahora.isoformat()}

    carpeta.mkdir(exist_ok=True)
    base = f"{ahora:%Y%m%d-%H%M%S}-{solicitud['servicio']}"
    ruta, n = carpeta / f"{base}.json", 1
    while ruta.exists():  # dos solicitudes en el mismo segundo no se pisan
        n += 1
        ruta = carpeta / f"{base}-{n}.json"
    ruta.write_text(json.dumps(solicitud, ensure_ascii=False, indent=2), encoding="utf-8")
    return ruta
