"""Pruebas de servidor.atender(): sin red ni clave.   uv run test_servidor.py"""
import tempfile
from pathlib import Path

from servidor import atender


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

print("OK")
