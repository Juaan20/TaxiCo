"""Solución de referencia de trocear(), para rescatar a quien se atasque. Copiadla en rag/indexar.py solo si no os sale."""
import re


def trocear(texto: str, archivo: str) -> list[dict]:
    """Un trozo por encabezado (#, ##, ###…). La cita es archivo#encabezado."""
    trozos, titulo, lineas = [], "inicio", []

    def cerrar():
        cuerpo = "\n".join(lineas).strip()
        if cuerpo:
            trozos.append({"cita": f"{archivo}#{titulo}", "texto": f"{titulo}\n{cuerpo}"})

    for linea in texto.splitlines():
        m = re.match(r"^#{1,6}\s+(.*)", linea)
        if m:
            cerrar()
            titulo, lineas = m.group(1).strip(), []
        else:
            lineas.append(linea)
    cerrar()
    return trozos
