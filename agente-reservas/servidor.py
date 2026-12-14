"""Central web de TaxiCo: sirve web/index.html y conecta su chat con los agentes.   uv run servidor.py"""
import json
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from datetime import datetime

import anthropic

import atencion
import coordinador
import datos
import taxista
from agente import MENSAJE_RECHAZO, MENSAJE_VACIO, _cliente, _texto, responder
from herramientas import CARPETA, MADRID

CON_TELEFONO = {"TAXISTA": taxista.responder, "ATENCION": atencion.responder}  # se les reconoce por el teléfono

PAGINA = Path(__file__).resolve().parent / "web" / "index.html"
MAX_BYTES = 1_000_000  # tope del cuerpo de una petición; el historial crece, pero 1 MB sobra
MODELO_AYUDANTES = "claude-sonnet-5-5"
# Quién puede llamar: este servidor y la web de Vite (que pasa /api aquí). Frena a otras webs abiertas en el
# navegador (CSRF) y a otros nombres que apunten a 127.0.0.1 (DNS rebinding).
HOSTS = {"127.0.0.1:8000", "localhost:8000", "127.0.0.1:5173", "localhost:5173"}

BASE = (
    "Eres {nombre}, un agente del equipo de TaxiCo, una startup de taxis rurales y coche compartido "
    "en los pueblos de la provincia de Zaragoza. Ayudas al equipo con {tarea}. "
    "Hablas en español de España, de tú, con frases cortas y sin jerga sin explicar. "
    "Escribes en texto plano, sin listas ni negritas. Si no sabes algo, lo dices; no inventas datos. "
    "Nunca pidas ni guardes el motivo médico de un viaje."
)
ROLES = {
    "PIXEL": BASE.format(nombre="PIXEL", tarea="desarrollo: la web, la app y el código"),
    "ATLAS": BASE.format(nombre="ATLAS", tarea="investigación: buscar ideas, comparar opciones y resumir lo que encuentras"),
    "BYTE": BASE.format(nombre="BYTE", tarea="diseño: pantallas, colores, textos y que todo sea fácil para personas mayores"),
    "ECHO": BASE.format(nombre="ECHO", tarea="organización: planes, tareas, reuniones y prioridades del equipo"),
}


def conversar(historial, mensaje, agente, cliente=None):
    """Conversación libre con uno de los ayudantes: sin herramientas ni solicitudes, solo texto."""
    if not mensaje.strip():
        return MENSAJE_VACIO, historial
    cliente = cliente or _cliente()
    nuevo = historial + [{"role": "user", "content": mensaje}]
    r = cliente.messages.create(model=MODELO_AYUDANTES, max_tokens=1500, system=ROLES[agente], messages=nuevo)
    texto = _texto(r.content).strip()
    if r.stop_reason == "refusal" or not texto:
        return MENSAJE_RECHAZO, historial  # ese turno no se guarda
    return texto, nuevo + [{"role": "assistant", "content": texto}]


def contar_solicitudes(carpeta):
    return len(list(carpeta.glob("*.json")))


def atender(cuerpo, carpeta=CARPETA, responder=responder, conversar=conversar):
    """Un mensaje del navegador entra; sale (estado HTTP, respuesta JSON). Aparte del servidor para poder probarlo."""
    historial, mensaje = cuerpo.get("historial"), cuerpo.get("mensaje")
    agente = cuerpo.get("agente", "RESERVAS")
    telefono = cuerpo.get("telefono")
    if not isinstance(historial, list) or not isinstance(mensaje, str) or agente not in ("RESERVAS", *CON_TELEFONO, *ROLES):
        return 400, {"error": "Petición mal formada."}
    if agente in CON_TELEFONO and not (isinstance(telefono, str) and telefono.strip()):
        return 400, {"error": "Falta el teléfono."}
    antes = contar_solicitudes(carpeta)
    try:
        if agente == "RESERVAS":
            texto, nuevo = responder(historial, mensaje, "central", carpeta=carpeta)
        elif agente in CON_TELEFONO:
            texto, nuevo = CON_TELEFONO[agente](historial, mensaje, telefono)
        else:
            texto, nuevo = conversar(historial, mensaje, agente)
    except anthropic.BadRequestError as e:
        return 502, {"error": f"La API ha rechazado la petición (avisa al equipo): {e.message}"}
    except (anthropic.APIConnectionError, anthropic.APIStatusError):
        return 503, {"error": "No he podido conectar ahora mismo. Vuelve a probar en un momento."}
    except TypeError as e:  # el SDK lo lanza cuando no encuentra la clave
        if "authentication" not in str(e):
            raise
        return 500, {"error": "Falta la clave de Anthropic. Mira el README."}
    return 200, {"respuesta": texto, "historial": nuevo, "guardada": contar_solicitudes(carpeta) > antes}


def estado(base=datos.BASE):
    """Lo que ha pasado, para el panel de la web: reservas, mensajes por enviar e incidencias, lo último primero."""
    def ultimos(carpeta, n):
        return [datos._leer(r) for r in sorted((base / carpeta).glob("*.json"), reverse=True)[:n]]

    return {
        "reservas": [{"id": id, "estado": r["estado"], "resumen": datos.resumen(r), "taxista": r.get("taxista"),
                      "ofrecida_a": (r.get("ofrecida_a") or {}).get("taxista")}
                     for id, r in reversed(list(datos.reservas(base).items()))][:20],
        "avisos": ultimos("avisos", 20),
        "incidencias": ultimos("incidencias", 20),
        "taxistas": [{"nombre": t["nombre"], "telefono": t["telefono"]} for t in datos.taxistas(base)],
    }


class Manejador(BaseHTTPRequestHandler):
    def _enviar(self, estado, tipo, datos):
        self.send_response(estado)
        self.send_header("Content-Type", tipo)
        self.send_header("Content-Length", str(len(datos)))
        self.end_headers()
        self.wfile.write(datos)

    def _ajena(self):
        """True (y responde 403) si la petición no viene de esta máquina por un host permitido."""
        origen = self.headers.get("Origin")
        if self.headers.get("Host") in HOSTS and (origen is None or origen.removeprefix("http://") in HOSTS):
            return False
        self._enviar(403, "text/plain; charset=utf-8", b"Prohibido.")
        return True

    def do_GET(self):
        if self._ajena():
            return
        if self.path in ("/", "/index.html"):
            self._enviar(200, "text/html; charset=utf-8", PAGINA.read_bytes())
        elif self.path == "/estado":
            self._enviar(200, "application/json", json.dumps(estado()).encode("utf-8"))
        else:
            self._enviar(404, "text/plain; charset=utf-8", b"No existe.")

    def do_POST(self):
        if self._ajena():
            return
        if self.path == "/coordinador":
            hecho = coordinador.revisar(datetime.now(MADRID))
            return self._enviar(200, "application/json", json.dumps({"hecho": hecho}).encode("utf-8"))
        if self.path != "/mensaje":
            return self._enviar(404, "text/plain; charset=utf-8", b"No existe.")
        largo = self.headers.get("Content-Length", "")
        largo = int(largo) if largo.isdigit() else 0
        if not 0 < largo <= MAX_BYTES:
            return self._enviar(413, "application/json", b'{"error": "Mensaje demasiado grande."}')
        try:
            cuerpo = json.loads(self.rfile.read(largo))
        except ValueError:
            return self._enviar(400, "application/json", b'{"error": "JSON no valido."}')
        estado, datos = atender(cuerpo if isinstance(cuerpo, dict) else {})
        self._enviar(estado, "application/json", json.dumps(datos).encode("utf-8"))


if __name__ == "__main__":
    # 127.0.0.1: solo este equipo. shortcut: sin login; subirlo a internet exigiría uno.
    print("Central de TaxiCo en http://127.0.0.1:8000  (Ctrl+C para parar)")
    ThreadingHTTPServer(("127.0.0.1", 8000), Manejador).serve_forever()
