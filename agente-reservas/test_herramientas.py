"""Comprueba la validación y el guardado de solicitudes (sin red ni claves).   uv run test_herramientas.py"""
import json
import tempfile
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

from herramientas import SolicitudInvalida, guardar_solicitud

AHORA = datetime(2026, 12, 10, 12, 0, tzinfo=ZoneInfo("Europe/Madrid"))
SOLICITUD_OK = {
    "servicio": "programada",
    "reserva": {"nombre": "Marta", "telefono": "600000000", "relacion_con_pasajero": "familiar"},
    "pasajero": {"nombre": "Pilar"},
    "origen": {"pueblo": "Tarazona", "punto_recogida": "Plaza de España"},
    "destino": {"lugar": "Hospital Clínico"},
    "fecha_hora": "2026-12-11T09:00:00",
    "vuelta": "2026-12-11T13:00:00",
    "viajeros": 1,
    "necesidades": {"taxi_adaptado": True, "perro_asistencia": False, "mascota": None},
}
tmp = Path(tempfile.mkdtemp())


def con(**cambios):
    """Copia de la solicitud buena con cambios; 'destino__lugar' cambia un campo anidado."""
    datos = json.loads(json.dumps(SOLICITUD_OK))
    for ruta, valor in cambios.items():
        *padres, clave = ruta.split("__")
        destino = datos
        for p in padres:
            destino = destino[p]
        destino[clave] = valor
    return datos


def error(datos, texto=""):
    try:
        guardar_solicitud(datos, "simulador", None, AHORA, tmp)
    except SolicitudInvalida as e:
        assert texto in str(e).lower(), f"el error «{e}» no menciona «{texto}»"
        return
    raise AssertionError(f"tenía que dar error: {datos}")


# Guarda una solicitud buena: solo las claves del esquema más estado, canal y creada_en
ruta = guardar_solicitud(SOLICITUD_OK, "simulador", None, AHORA, tmp)
guardado = json.loads(ruta.read_text(encoding="utf-8"))
assert guardado["estado"] == "pendiente_confirmacion" and guardado["canal"] == "simulador"
assert set(guardado) == set(SOLICITUD_OK) | {"estado", "canal", "creada_en"}

# El teléfono que da el canal sustituye al que dijo la persona
ruta = guardar_solicitud(SOLICITUD_OK, "whatsapp", "600111222", AHORA, tmp)
assert json.loads(ruta.read_text(encoding="utf-8"))["reserva"]["telefono"] == "600111222"

# Fechas
error(con(fecha_hora=None), "fecha")
error(con(fecha_hora="2026-12-09T09:00:00"), "pasad")  # sin zona: se entiende hora de Madrid
error(con(fecha_hora="2026-12-09T09:00:00+01:00"), "pasad")
error(con(vuelta="2026-12-11T08:00:00"), "vuelta")

# Zaragoza capital solo como destino
error(con(origen__pueblo="Zaragoza"), "zaragoza")
error(con(origen__pueblo=" ZARAGOZA capital "), "zaragoza")
guardar_solicitud(con(destino__lugar="Zaragoza"), "simulador", None, AHORA, tmp)

# Nada de datos de salud en destino ni punto de recogida
for texto in ("Oncología del Clínico", "ONCOLOGIA", "Diálisis"):
    error(con(destino__lugar=texto), "centro")
error(con(origen__punto_recogida="planta 3"), "centro")
guardar_solicitud(con(destino__lugar="Hospital Clínico"), "simulador", None, AHORA, tmp)

# Viajeros de 1 a 8
error(con(viajeros=0), "viajeros")
error(con(viajeros=9), "viajeros")

# Campos que no existen, ni sueltos ni dentro de otro objeto
error(con(motivo="revisión"), "motivo")
error(con(destino__motivo="revisión"), "motivo")

# Taxi al momento: la fecha se ignora
ruta = guardar_solicitud(con(servicio="al_momento"), "simulador", None, AHORA, tmp)
assert json.loads(ruta.read_text(encoding="utf-8"))["fecha_hora"] is None

# Revisión final: textos vacíos
for campo in ("reserva__nombre", "reserva__telefono", "origen__pueblo", "origen__punto_recogida", "destino__lugar"):
    error(con(**{campo: "  "}), "vac")
error(con(pasajero={"nombre": ""}), "vac")

# El teléfono es solo un número; el que da el canal sustituye al dicho, incluso si venía vacío
error(con(reserva__telefono="600 – para la quimio"), "tel")
guardar_solicitud(con(reserva__telefono="600 123 456"), "simulador", None, AHORA, tmp)
guardar_solicitud(con(reserva__telefono=""), "whatsapp", "600111222", AHORA, tmp)

# Variantes de Zaragoza capital como origen
for variante in ("Zaragoza (capital)", "zaragoza,", "Zaragoza, Delicias", "Zgz", "Saragossa", "Ciudad de Zaragoza"):
    error(con(origen__pueblo=variante), "zaragoza")

# Los barrios rurales son del municipio de Zaragoza: tampoco se recoge allí (caso 3 de tests/encargos.md)
for barrio in ("Casetas", "casetas (Zaragoza)", "Peñaflor", "Peñaflor de Gállego", "San Juan de Mozarrifar",
               "La Cartuja Baja", "Barrio de Montañana", "Garrapinillos"):
    error(con(origen__pueblo=barrio), "barrio")
for pueblo in ("Utebo", "Cuarte de Huerva", "Villanueva de Gállego", "Zuera", "San Mateo de Gállego"):  # pueblos de verdad
    guardar_solicitud(con(origen__pueblo=pueblo), "simulador", None, AHORA, tmp)

# Más formas de decir un servicio de salud, y en cualquier texto libre
for texto in ("Hospital Clínico, revisión cardiología", "Psiquiatría Miguel Servet", "salud mental", "UCI del Clínico",
              "Rehabilitación", "onco del Clínico", "Hematología", "Consulta 4"):
    error(con(destino__lugar=texto), "centro")
error(con(origen__punto_recogida="3ª planta"), "centro")
error(con(pasajero={"nombre": "Pilar (va a quimio)"}), "centro")
error(con(origen__pueblo="Borja, quimio"), "centro")
guardar_solicitud(  # lo que parece salud pero no lo es
    con(origen__punto_recogida="Planta baja de la residencia", reserva__nombre="Lucía", destino__lugar="Consultorio médico"),
    "simulador", None, AHORA, tmp)

# Las fechas con zona se guardan en hora de Madrid
ruta = guardar_solicitud(con(fecha_hora="2026-12-11T09:00:00Z", vuelta="2026-12-11T13:00:00Z"), "simulador", None, AHORA, tmp)
guardado = json.loads(ruta.read_text(encoding="utf-8"))
assert guardado["fecha_hora"] == "2026-12-11T10:00:00+01:00" and guardado["vuelta"] == "2026-12-11T14:00:00+01:00"

print("OK")
