"""COORDINADOR: busca taxista para cada reserva pendiente y avisa al equipo si nadie la coge.
No usa IA: son reglas fijas.   uv run coordinador.py
shortcut: se lanza a mano; en producción, una tarea programada lo lanzaría cada 5 minutos."""
from datetime import datetime, timedelta

import datos
from herramientas import MADRID, _normalizar

ESPERA = {"al_momento": timedelta(minutes=5), "programada": timedelta(minutes=30)}  # tiempo para contestar
MARGEN = timedelta(hours=12)  # reserva programada sin taxista a menos de esto del viaje: aviso al equipo


def hora_viaje(reserva):
    return datetime.fromisoformat(reserva["fecha_hora"] or reserva["creada_en"])


def candidatos(reserva, taxistas):
    """Taxistas que pueden hacer la carrera, en orden. El perro de asistencia no filtra: se admite siempre."""
    pueblo, dia = _normalizar(reserva["origen"]["pueblo"]), hora_viaje(reserva).date().isoformat()
    n, ya = reserva["necesidades"], reserva.get("rechazada_por", [])
    return [t for t in taxistas
            if pueblo in {_normalizar(p) for p in t["pueblos"]}
            and dia not in t["dias_libres"]
            and t["id"] not in ya
            and (t["adaptado"] or not n["taxi_adaptado"])
            and (t["acepta_mascotas"] or not n["mascota"])]


def revisar(ahora, base=datos.BASE):
    """Una pasada por las reservas pendientes. Devuelve lo que ha hecho, en frases cortas."""
    hecho, taxistas = [], datos.taxistas(base)
    for id, r in datos.reservas(base).items():
        if r["estado"] != "pendiente_confirmacion":
            continue
        oferta = r.get("ofrecida_a")
        if oferta:
            if ahora - datetime.fromisoformat(oferta["en"]) < ESPERA[r["servicio"]]:
                continue  # todavía tiene tiempo para contestar
            r["rechazada_por"] = r.get("rechazada_por", []) + [oferta["taxista"]]  # no contestar cuenta como no
            r["ofrecida_a"] = None
            hecho.append(f"{id}: {oferta['taxista']} no ha contestado")

        libres = candidatos(r, taxistas)
        if libres:
            t = libres[0]
            r["ofrecida_a"] = {"taxista": t["id"], "en": ahora.isoformat()}
            datos.avisar(t["telefono"], f"Carrera nueva: {datos.resumen(r)} ¿La coges?", ahora, base)
            hecho.append(f"{id}: ofrecida a {t['nombre']}")

        cerca = r["servicio"] == "programada" and hora_viaje(r) - ahora < MARGEN
        if (not libres or cerca) and not r.get("equipo_avisado"):
            motivo = "ningún taxista libre" if not libres else "falta poco y nadie la ha aceptado"
            datos.incidencia({"tipo": "sin_taxista", "viaje_id": id, "urgente": True,
                              "descripcion": f"Reserva sin taxista: {motivo}. {datos.resumen(r)}"}, ahora, base)
            r["equipo_avisado"] = True
            hecho.append(f"{id}: aviso al equipo ({motivo})")
        datos.guardar_reserva(id, r, base)
    return hecho


if __name__ == "__main__":
    for linea in revisar(datetime.now(MADRID)) or ["Nada que hacer."]:
        print(linea)
