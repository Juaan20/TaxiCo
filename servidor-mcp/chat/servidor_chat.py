"""Servidor del chatbot de la landing: recibe la pregunta de la web y responde con rag/preguntar.py.

Uso (dentro de servidor-mcp/):
    uv run chat/servidor_chat.py

La clave de API se queda aquí, en vuestro ordenador (servidor-mcp/.env), y nunca llega al navegador.
Solo escucha en 127.0.0.1: nadie de fuera de vuestro ordenador puede usarlo.
"""
import json
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "rag"))
from preguntar import preguntar  # noqa: E402

PUERTO = 8787   # si lo cambiáis, cambiadlo también en chatbot.js


def separar(salida: str) -> dict:
    """preguntar() termina con una línea «[n] cita» por fuente: las separamos del texto."""
    texto, *citas = salida.split("\n[")
    return {"texto": texto, "citas": [c.split("] ", 1)[1] for c in citas]}


class Chat(BaseHTTPRequestHandler):
    def cabeceras(self, codigo: int):
        self.send_response(codigo)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Access-Control-Allow-Origin", "*")   # la web se abre desde otro puerto (Live Server)
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_OPTIONS(self):   # el navegador pregunta antes de mandar el JSON
        self.cabeceras(204)

    def do_POST(self):
        try:
            datos = json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0))))
            pregunta = str(datos.get("pregunta", "")).strip()[:500]
            respuesta, codigo = separar(preguntar(pregunta)), 200
        except SystemExit as e:        # p. ej. falta la clave en .env
            respuesta, codigo = {"error": str(e)}, 500
        except Exception as e:
            respuesta, codigo = {"error": f"{type(e).__name__}: {e}"}, 500
        self.cabeceras(codigo)
        self.wfile.write(json.dumps(respuesta, ensure_ascii=False).encode())


if __name__ == "__main__":
    print(f"Chat escuchando en http://127.0.0.1:{PUERTO}  (Ctrl+C para parar)", flush=True)
    ThreadingHTTPServer(("127.0.0.1", PUERTO), Chat).serve_forever()
