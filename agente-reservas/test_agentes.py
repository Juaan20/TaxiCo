"""Comprueba TAXISTA, ATENCIÓN y COORDINADOR sin red ni claves.   uv run test_agentes.py"""
import shutil
import tempfile
from datetime import timedelta
from pathlib import Path

import atencion
import coordinador
import datos
import taxista
from datos import NoSePuede
from herramientas import guardar_solicitud
from test_agente import AHORA, SOLICITUD, Bloque, ClienteFalso, NS, texto

base = Path(tempfile.mkdtemp())
shutil.copy(datos.BASE / "taxistas.json", base)
FAMILIA = "600000000"
carmen, angel, luis = (next(t for t in datos.taxistas(base) if t["id"] == i) for i in ("carmen", "angel", "luis"))


def falla(funcion, *args, texto=""):
    try:
        funcion(*args)
    except NoSePuede as e:
        assert texto in str(e), str(e)
        return
    raise AssertionError("tenía que fallar")


def avisos_para(telefono):
    return [a for a in map(datos._leer, sorted((base / "avisos").glob("*.json"))) if a["para"] == telefono]


def reserva(id):
    return datos.reservas(base)[id]


# Una reserva de Tarazona con taxi adaptado y vuelta: solo Carmen tiene taxi adaptado
adaptada = {**SOLICITUD, "vuelta": "2026-12-11T13:00:00",
            "necesidades": {"taxi_adaptado": True, "perro_asistencia": False, "mascota": None}}
id_a = guardar_solicitud(adaptada, "simulador", None, AHORA, base / "solicitudes").stem
assert coordinador.revisar(AHORA, base) == [f"{id_a}: ofrecida a Carmen"]
assert "¿La coges?" in avisos_para(carmen["telefono"])[-1]["texto"]
assert coordinador.revisar(AHORA + timedelta(minutes=10), base) == []  # aún tiene tiempo para contestar

# TAXISTA: cada uno ve solo lo suyo y solo acepta lo que le ofrecen
assert id_a in taxista.ejecutar("ver_carreras", {}, carmen, AHORA, base)
assert taxista.ejecutar("ver_carreras", {}, angel, AHORA, base).startswith("No tienes")
falla(taxista.ejecutar, "aceptar_carrera", {"id": id_a}, angel, AHORA, base, texto="no te la están ofreciendo")
falla(taxista.ejecutar, "avisar_retraso", {"id": id_a, "minutos": 5}, carmen, AHORA, base, texto="aceptado")
taxista.ejecutar("aceptar_carrera", {"id": id_a}, carmen, AHORA, base)
assert reserva(id_a)["estado"] == "confirmada" and reserva(id_a)["taxista"] == "carmen"
assert avisos_para(FAMILIA)[-1]["texto"].startswith("¡Hecho! Carmen recoge a Pilar el viernes 11 de diciembre a las 9:00")
falla(taxista.ejecutar, "avisar_retraso", {"id": id_a, "minutos": 500}, carmen, AHORA, base, texto="entre 1 y 120")
taxista.ejecutar("avisar_retraso", {"id": id_a, "minutos": 10}, carmen, AHORA, base)
assert "10 minutos tarde" in avisos_para(FAMILIA)[-1]["texto"]

# ATENCIÓN: solo los viajes de su teléfono; lo urgente va a una persona; el olvido avisa al taxista
assert id_a in atencion.ejecutar("ver_mis_viajes", {}, "+34 600 00 00 00", AHORA, base)
assert atencion.ejecutar("ver_mis_viajes", {}, "699999999", AHORA, base).startswith("No hay")
falla(atencion.ejecutar, "registrar_incidencia", {"tipo": "otra", "viaje_id": id_a, "descripcion": "x"},
      "699999999", AHORA, base, texto="no es de este teléfono")
falla(atencion.ejecutar, "registrar_incidencia", {"tipo": "queja", "viaje_id": id_a, "descripcion": "llegó tarde a la quimio"},
      FAMILIA, AHORA, base, texto="salud")
assert "persona del equipo" in atencion.ejecutar(
    "registrar_incidencia", {"tipo": "taxi_no_ha_venido", "viaje_id": id_a, "descripcion": "Lleva 20 minutos esperando"},
    FAMILIA, AHORA, base)
atencion.ejecutar("registrar_incidencia", {"tipo": "objeto_olvidado", "viaje_id": id_a, "descripcion": "un bolso negro"},
                  FAMILIA, AHORA, base)
assert "un bolso negro" in avisos_para(carmen["telefono"])[-1]["texto"]
atencion.ejecutar("avisar_listo_vuelta", {"viaje_id": id_a}, FAMILIA, AHORA, base)
assert "Pilar ya te espera para volver" in avisos_para(carmen["telefono"])[-1]["texto"]
incidencias = [datos._leer(i) for i in (base / "incidencias").glob("*.json")]
assert sorted(i["urgente"] for i in incidencias) == [False, True]

# Día libre: su carrera de ese día vuelve a pendientes y se avisa a la familia
assert "1" in taxista.ejecutar("marcar_dia_libre", {"fecha": "2026-12-11"}, carmen, AHORA, base)
assert reserva(id_a)["estado"] == "pendiente_confirmacion" and "carmen" in reserva(id_a)["rechazada_por"]
assert "buscamos otro taxista" in avisos_para(FAMILIA)[-1]["texto"]
falla(taxista.ejecutar, "marcar_dia_libre", {"fecha": "2026-01-01"}, carmen, AHORA, base, texto="pasado")
# Carmen era la única con taxi adaptado: el coordinador avisa al equipo, una sola vez
assert coordinador.revisar(AHORA, base) == [f"{id_a}: aviso al equipo (ningún taxista libre)"]
assert coordinador.revisar(AHORA, base) == []

# COORDINADOR: si nadie contesta a tiempo, pasa al siguiente; el perro de asistencia no filtra a nadie
zuera = {**SOLICITUD, "origen": {"pueblo": "Zuera", "punto_recogida": "La plaza"}, "fecha_hora": "2026-12-20T10:00:00",
         "necesidades": {"taxi_adaptado": False, "perro_asistencia": True, "mascota": None}}
id_z = guardar_solicitud(zuera, "simulador", None, AHORA, base / "solicitudes").stem
assert coordinador.revisar(AHORA, base) == [f"{id_z}: ofrecida a Luis"]
hecho = coordinador.revisar(AHORA + timedelta(minutes=31), base)
assert hecho == [f"{id_z}: luis no ha contestado", f"{id_z}: aviso al equipo (ningún taxista libre)"], hecho
# Falta poco y nadie la ha aceptado: se ofrece a un taxista Y se avisa al equipo a la vez, una sola vez
pronto = {**SOLICITUD, "origen": {"pueblo": "Borja", "punto_recogida": "La plaza"}, "fecha_hora": "2026-12-10T20:00:00"}
id_p = guardar_solicitud(pronto, "simulador", None, AHORA, base / "solicitudes").stem
hecho = coordinador.revisar(AHORA, base)
assert hecho == [f"{id_p}: ofrecida a Ángel", f"{id_p}: aviso al equipo (falta poco y nadie la ha aceptado)"], hecho
assert reserva(id_p)["ofrecida_a"]["taxista"] == "angel"
assert coordinador.revisar(AHORA + timedelta(minutes=10), base) == []  # no repite el aviso
# Con más de 12 horas de margen, solo se ofrece
lejos = {**pronto, "fecha_hora": "2026-12-12T20:00:00"}
id_l = guardar_solicitud(lejos, "simulador", None, AHORA, base / "solicitudes").stem
assert coordinador.revisar(AHORA, base) == [f"{id_l}: ofrecida a Ángel"]

# Con mascota, Carmen no entra aunque sea de Tarazona
con_mascota = {**SOLICITUD, "fecha_hora": "2026-12-21T10:00:00",
               "necesidades": {"taxi_adaptado": False, "perro_asistencia": False, "mascota": {"tamano": "pequeno", "transportin": True}}}
assert [t["id"] for t in coordinador.candidatos(con_mascota | {"creada_en": AHORA.isoformat()}, datos.taxistas(base))] == ["angel"]

# El bucle con Claude: el taxista se reconoce por su teléfono y la herramienta llega al agente
uso = NS(content=[Bloque(type="tool_use", id="t1", name="ver_carreras", input={})], stop_reason="tool_use", stop_details=None)
cliente = ClienteFalso([uso, texto("No tienes nada hoy.")])
respuesta, _ = taxista.responder([], "¿Qué tengo?", "+34 600000003", cliente=cliente, ahora=AHORA, base=base)
assert respuesta == "No tienes nada hoy."
assert cliente.llamadas[0]["tools"] == taxista.HERRAMIENTAS and "Luis" in cliente.llamadas[0]["system"]
assert cliente.llamadas[1]["messages"][-1]["content"][0]["content"].startswith("No tienes")
respuesta, historial = taxista.responder([], "Hola", "611111111", cliente=ClienteFalso([]), ahora=AHORA, base=base)
assert "No te encuentro" in respuesta and historial == []

print("OK")
