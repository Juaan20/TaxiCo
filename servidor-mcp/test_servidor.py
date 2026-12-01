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


# Carga y lista las 4 tools
assert sorted(t.name for t in asyncio.run(servidor.mcp.list_tools())) == [
    "clasificar", "guardar_respuesta", "publicar_bandeja", "ver_bandeja"]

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
