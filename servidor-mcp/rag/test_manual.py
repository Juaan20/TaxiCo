"""Comprueba que manual/ se trocea bien y que BM25 encuentra los códigos.   uv run rag/test_manual.py
No necesita claves ni crea indice.json.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from buscar import bm25  # noqa: E402
from indexar import RAIZ, trocear  # noqa: E402

trozos = []
for f in sorted((RAIZ / "manual").glob("*.md")):
    trozos += trocear(f.read_text(encoding="utf-8"), f"manual/{f.name}")

assert len(trozos) >= 20, f"Solo {len(trozos)} trozos: ¿falta el manual?"
# Un código exacto: BM25 tiene que sacar primero el trozo que lo contiene
assert "PER-03" in [t for t in trozos if t["cita"] == bm25("PER-03", trozos)[0]][0]["texto"], bm25("PER-03", trozos)[:3]
# Lo que no está en el manual no puede salir (así el RAG dirá «no lo sé»)
assert bm25("bonus", trozos) == [], bm25("bonus", trozos)
print(f"manual/ correcto: {len(trozos)} trozos")
