"""Pruebas de servidor.atender(): sin red ni clave.   uv run test_servidor.py"""
import tempfile
from pathlib import Path

import shutil
from datetime import datetime
from zoneinfo import ZoneInfo

import datos as datos_mod
import servidor
from servidor import atender

AHORA = datetime(2026, 12, 10, 12, 0, tzinfo=ZoneInfo("Europe/Madrid"))


def responder_que_guarda(historial, mensaje, canal, carpeta):
    (carpeta / "x.json").write_text("{}")
    return "Guardada.", historial + [{"role": "user", "content": mensaje}]


def responder_que_pregunta(historial, mensaje, canal, carpeta):
    return "¿A dónde vas?", historial + [{"role": "user", "content": mensaje}]


with tempfile.TemporaryDirectory() as t:
    carpeta = Path(t)
    assert atender({}, carpeta)[0] == 400
    assert atender({"historial": "no", "mensaje": "hola"}, carpeta)[0] == 400
    assert atender({"historial": [], "mensaje": 5}, carpeta)[0] == 400

    estado, datos = atender({"historial": [], "mensaje": "hola"}, carpeta, responder_que_pregunta)
    assert estado == 200 and datos["respuesta"] == "¿A dónde vas?" and datos["guardada"] is False

    estado, datos = atender({"historial": [], "mensaje": "sí"}, carpeta, responder_que_guarda)
    assert estado == 200 and datos["guardada"] is True

    def conversar_falso(historial, mensaje, agente):
        return f"Soy {agente}.", historial + [{"role": "user", "content": mensaje}]

    assert atender({"agente": "NOEXISTE", "historial": [], "mensaje": "hola"}, carpeta)[0] == 400
    estado, datos = atender({"agente": "PIXEL", "historial": [], "mensaje": "hola"}, carpeta, conversar=conversar_falso)
    assert estado == 200 and datos["respuesta"] == "Soy PIXEL." and datos["guardada"] is False

    # TAXISTA y ATENCION necesitan el teléfono, y se lo pasa al agente
    assert atender({"agente": "TAXISTA", "historial": [], "mensaje": "hola"}, carpeta)[0] == 400
    servidor.CON_TELEFONO["TAXISTA"] = lambda historial, mensaje, telefono: (f"Hola, {telefono}.", historial)
    estado, datos = atender({"agente": "TAXISTA", "historial": [], "mensaje": "hola", "telefono": "600000001"}, carpeta)
    assert estado == 200 and datos["respuesta"] == "Hola, 600000001."

    # El panel: lo último primero, y los taxistas sin más datos que nombre y teléfono
    base = Path(t) / "base"
    (base / "solicitudes").mkdir(parents=True)
    shutil.copy(datos_mod.BASE / "taxistas.json", base)
    datos_mod.avisar("600000000", "primero", AHORA, base)
    datos_mod.avisar("600000000", "segundo", AHORA, base)
    panel = servidor.estado(base)
    assert [a["texto"] for a in panel["avisos"]] == ["segundo", "primero"] and panel["reservas"] == []
    assert set(panel["taxistas"][0]) == {"nombre", "telefono"}

# Una web ajena abierta en el navegador no puede usar el servidor (CSRF), ni otro nombre de host (DNS rebinding)
import http.client
import threading
from http.server import ThreadingHTTPServer

web = ThreadingHTTPServer(("127.0.0.1", 0), servidor.Manejador)
threading.Thread(target=web.serve_forever, daemon=True).start()


def pedir(metodo, ruta, cabeceras):
    c = http.client.HTTPConnection("127.0.0.1", web.server_port)
    c.request(metodo, ruta, body=b"[]" if metodo == "POST" else None, headers=cabeceras)
    return c.getresponse().status


assert pedir("POST", "/mensaje", {"Host": "127.0.0.1:8000", "Origin": "https://web-mala.example",
                                  "Content-Type": "text/plain"}) == 403
assert pedir("GET", "/", {"Host": "web-mala.example"}) == 403
assert pedir("POST", "/mensaje", {"Host": "localhost:5173", "Origin": "http://localhost:5173"}) == 400  # el proxy de Vite
assert pedir("GET", "/", {"Host": "127.0.0.1:8000"}) == 200
web.shutdown()

print("OK")
