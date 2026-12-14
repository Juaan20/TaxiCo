"""Comprueba el bucle del agente con un cliente de mentira (sin red ni claves).   uv run test_agente.py"""
import json
import re
import tempfile
from datetime import datetime
from itertools import cycle
from pathlib import Path
from types import SimpleNamespace as NS
from zoneinfo import ZoneInfo

import agente
from agente import MAX_VUELTAS, prompt_sistema, responder
from herramientas import HERRAMIENTA

AHORA = datetime(2026, 12, 10, 12, 0, tzinfo=ZoneInfo("Europe/Madrid"))
SOLICITUD = {
    "servicio": "programada",
    "reserva": {"nombre": "Marta", "telefono": "600000000", "relacion_con_pasajero": "familiar"},
    "pasajero": {"nombre": "Pilar"},
    "origen": {"pueblo": "Tarazona", "punto_recogida": "Plaza de España"},
    "destino": {"lugar": "Hospital Clínico"},
    "fecha_hora": "2026-12-11T09:00:00",
    "vuelta": None,
    "viajeros": 1,
    "necesidades": {"taxi_adaptado": False, "perro_asistencia": False, "mascota": None},
}


class Bloque(NS):
    """Como un bloque del SDK: se puede pasar a diccionario."""

    def model_dump(self, **kw):
        return {k: v for k, v in vars(self).items() if v is not None}


def texto(t):
    return NS(content=[Bloque(type="text", text=t)], stop_reason="end_turn", stop_details=None)


def herramienta(datos, id="t1"):
    bloque = Bloque(type="tool_use", id=id, name="guardar_solicitud", input=datos)
    return NS(content=[bloque], stop_reason="tool_use", stop_details=None)


class ClienteFalso:
    """Devuelve las respuestas preparadas, en orden, y apunta con qué se le ha llamado."""

    def __init__(self, respuestas):
        self.respuestas, self.llamadas = iter(respuestas), []
        self.beta = NS(messages=NS(create=self._create))

    def _create(self, **kw):
        self.llamadas.append({**kw, "messages": list(kw["messages"])})
        return next(self.respuestas)


def probar(respuestas, mensaje="Hola", historial=None):
    cliente, carpeta = ClienteFalso(respuestas), Path(tempfile.mkdtemp())
    salida = responder(historial or [], mensaje, "simulador", cliente=cliente, ahora=AHORA, carpeta=carpeta)
    return salida, cliente, carpeta


# Respuesta de texto: se devuelve tal cual y el historial crece en dos mensajes
(respuesta, historial), cliente, _ = probar([texto("Hola, ¿a dónde vas?")])
assert respuesta == "Hola, ¿a dónde vas?" and len(historial) == 2

# La llamada a la API lleva lo que dice el diseño, y nada de lo que este modelo rechaza
kw = cliente.llamadas[0]
assert kw["model"] == "claude-opus-5-5" and kw["output_config"] == {"effort": "low"}
assert kw["fallbacks"] == "default" and kw["betas"] == ["server-side-fallback-2026-07-01"]
assert kw["tools"] == [HERRAMIENTA] and "thinking" not in kw and "tool_choice" not in kw

# Herramienta válida y luego texto: se guarda el JSON y se devuelve el texto final
(respuesta, historial), cliente, carpeta = probar([herramienta(SOLICITUD), texto("Hecho, queda pendiente.")])
assert respuesta == "Hecho, queda pendiente." and len(list(carpeta.glob("*.json"))) == 1
resultado = cliente.llamadas[1]["messages"][-1]["content"][0]
assert resultado["type"] == "tool_result" and not resultado.get("is_error")
json.dumps(historial)  # el historial se puede guardar tal cual (el futuro webhook de WhatsApp lo hará)

# Destino con datos de salud: el agente recibe un error y no se guarda nada
malo = {**SOLICITUD, "destino": {"lugar": "Oncología del Clínico"}}
(respuesta, _), cliente, carpeta = probar([herramienta(malo), texto("¿A qué centro vas?")])
resultado = cliente.llamadas[1]["messages"][-1]["content"][0]
assert resultado["is_error"] is True and resultado["tool_use_id"] == "t1"
assert respuesta == "¿A qué centro vas?" and not list(carpeta.glob("*.json"))

# Rechazo del modelo: mensaje amable fijo, sin términos técnicos, y el historial no guarda ese turno
rechazo = NS(content=[], stop_reason="refusal", stop_details=NS(category="cyber"))
(respuesta, historial), _, _ = probar([rechazo], historial=[])
assert respuesta and not re.search(r"error|refusal|cyber", respuesta, re.I) and historial == []

# Mensaje vacío: no se llama a la API
(respuesta, historial), cliente, _ = probar([], mensaje="   ")
assert respuesta and cliente.llamadas == [] and historial == []

# Demasiadas vueltas seguidas: se corta con un mensaje amable
invalida = herramienta({**SOLICITUD, "viajeros": 0})
(respuesta, _), cliente, _ = probar(cycle([invalida]))
assert len(cliente.llamadas) == MAX_VUELTAS and respuesta == agente.MENSAJE_LIMITE

# Prompt: la fecha de hoy, las reglas clave y nada de formato que no se pueda leer en voz alta
prompt = prompt_sistema(AHORA)
assert "2026-12-10" in prompt and "jueves" in prompt
for clave in ("motivo", "pendiente", "confirmada", "Vecinos", "adaptado", "perro", "en los nombres", "ningún dato vacío", "un sí claro"):
    assert clave in prompt, clave
assert "**" not in prompt and "#" not in prompt
assert not re.search("[\U0001F000-\U0001FFFF☀-➿]", prompt)

# El razonamiento de turnos anteriores no se reenvía: va firmado con el prompt de entonces, que lleva la hora
anterior = [
    {"role": "user", "content": "Hola"},
    {"role": "assistant", "content": [{"type": "thinking", "thinking": "...", "signature": "firma"},
                                      {"type": "text", "text": "¿A dónde vas?"}]},
]
(_, historial), cliente, _ = probar([texto("¿Y a qué hora?")], mensaje="Al Clínico", historial=anterior)
enviado = cliente.llamadas[0]["messages"][1]["content"]
assert enviado == [{"type": "text", "text": "¿A dónde vas?"}], enviado

print("OK")
