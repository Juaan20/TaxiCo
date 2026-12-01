"""Comprueba el servidor de la bandeja con una copia del JSON.   uv run test_servidor.py"""
import asyncio
import json
import os
import shutil
import tempfile
from pathlib import Path

tmp = Path(tempfile.mkdtemp())
shutil.copy(Path(__file__).resolve().parent / "ejemplo" / "mensajes.json", tmp / "mensajes.json")
os.environ["BANDEJA"] = str(tmp / "mensajes.json")
os.environ["BANDEJA_HTML"] = str(tmp / "bandeja.html")

import servidor  # noqa: E402  (después de fijar las rutas)


def error(fn, *args, **kwargs):
    try:
        fn(*args, **kwargs)
    except ValueError as e:
        return str(e)
    raise AssertionError("tenía que dar error")


# Carga y lista las 7 tools
assert sorted(t.name for t in asyncio.run(servidor.mcp.list_tools())) == [
    "buscar_docs", "buscar_mensajes", "clasificar", "editar_mensaje", "guardar_respuesta", "publicar_bandeja", "ver_bandeja"]

# buscar_docs: con un buscador de mentira (el test no usa red ni claves); aviso si no hay nada; error si está vacía
servidor.buscar_en_manual = lambda pregunta: [{"cita": "manual/x.md#Tema", "texto": "Tema\ncuerpo"}]
assert servidor.buscar_docs("¿qué?") == "[manual/x.md#Tema]\nTema\ncuerpo"
servidor.buscar_en_manual = lambda pregunta: []
assert "No está en la documentación" in servidor.buscar_docs("¿nada?")
error(servidor.buscar_docs, "  ")

# buscar_mensajes: sin distinguir mayúsculas ni tildes; aviso si no hay nada; error si está vacía
assert servidor.buscar_mensajes("zuera").startswith("1 ·")
assert servidor.buscar_mensajes("GALLEGO").startswith("8 ·")
assert "Ningún mensaje" in servidor.buscar_mensajes("Teruel")
error(servidor.buscar_mensajes, "  ")

# editar_mensaje: cambia solo lo que se pasa; errores si no se pasa nada o el correo no tiene @
texto_antes = json.loads(servidor.mensaje(3))["texto"]
assert servidor.editar_mensaje(3, correo="asuncion.baquero@example.com") == "Mensaje 3 editado: correo"
m = json.loads(servidor.mensaje(3))
assert (m["correo"], m["nombre"], m["texto"]) == ("asuncion.baquero@example.com", "Asunción Baquero", texto_antes)
assert "ningún dato" in error(servidor.editar_mensaje, 3)
assert "@" in error(servidor.editar_mensaje, 3, correo="asuncion.example.com")

# Al principio todo está sin clasificar
assert len(servidor.ver_bandeja("nuevos").splitlines()) == 8

# clasificar válido
servidor.clasificar(2, "presupuesto", True)
m = json.loads(servidor.mensaje(2))
assert (m["tipo"], m["urgente"]) == ("presupuesto", True)
assert "URGENTE" in servidor.ver_bandeja("clasificados")

# tipo inválido: error que dice los válidos; id inexistente: error que dice los ids
e = error(servidor.clasificar, 1, "queja")
assert all(t in e for t in servidor.TIPOS), e
assert "1, 2, 3" in error(servidor.clasificar, 99, "duda")
assert "nuevos" in error(servidor.ver_bandeja, "otro")

# guardar_respuesta
servidor.guardar_respuesta(2, "Hola, llegamos a tiempo.")
assert json.loads(servidor.mensaje(2))["respuesta"] == "Hola, llegamos a tiempo."
assert len(servidor.ver_bandeja("con_respuesta").splitlines()) == 1
error(servidor.guardar_respuesta, 2, "   ")

# publicar: genera el HTML y escapa el texto (el spam trae un <a> y un <b>)
servidor.guardar_respuesta(5, "<script>alert(1)</script>")
servidor.clasificar(5, "spam")
html = Path(servidor.publicar_bandeja()).read_text(encoding="utf-8")
assert "<script>" not in html and "&lt;script&gt;" in html
assert 'http-equiv="refresh"' in html and "Nuevos" in html and "Con respuesta" in html

print("servidor correcto. Tablero de prueba:", tmp / "bandeja.html")
