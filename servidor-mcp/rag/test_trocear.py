"""Comprueba vuestra trocear().   uv run rag/test_trocear.py"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from indexar import trocear  # noqa: E402

doc = "Intro sin título\n# Bienvenida\nHola.\n## Horario\nDe 9 a 14.\nLos viernes, hasta las 13.\n## Vacío\n"
trozos = trocear(doc, "manual/prueba.md")
# Un chunk por encabezado con cuerpo (el vacío no cuenta) y el texto de antes va en «inicio»
assert [t["cita"] for t in trozos] == ["manual/prueba.md#inicio", "manual/prueba.md#Bienvenida", "manual/prueba.md#Horario"], trozos
# Cada chunk empieza por su título y lleva su cuerpo entero
assert trozos[2]["texto"] == "Horario\nDe 9 a 14.\nLos viernes, hasta las 13.", trozos[2]
# Un documento vacío: ningún chunk
assert trocear("", "x.md") == []
print("trocear() correcta")
