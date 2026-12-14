"""Simulador de WhatsApp en la terminal, para probar los agentes sin conectar nada.
   uv run chat.py                         RESERVAS
   uv run chat.py taxista 600000001       TAXISTA, escribiendo como el taxista de ese teléfono (mira taxistas.json)
   uv run chat.py atencion 600000000      ATENCIÓN, escribiendo desde ese teléfono"""
import sys

import anthropic

import agente
import atencion
import taxista

elegido, telefono = (sys.argv[1:] + [None, None])[:2]
elegido = elegido or "reservas"
if elegido == "reservas":
    responder = agente.responder
elif elegido in ("taxista", "atencion") and telefono:
    modulo = taxista if elegido == "taxista" else atencion
    responder = lambda historial, mensaje, canal: modulo.responder(historial, mensaje, telefono)  # noqa: E731
else:
    sys.exit(__doc__)

print(f"Simulador de TaxiCo ({elegido.upper()}). Escribe como lo harías por WhatsApp. Para terminar, escribe «salir».")
historial = []
while True:
    try:
        mensaje = input("\nTú: ")
    except (EOFError, KeyboardInterrupt):
        break
    if mensaje.strip().lower() == "salir":
        break
    try:
        respuesta, historial = responder(historial, mensaje, "simulador")
    except anthropic.BadRequestError as e:  # la API rechaza la petición: es un fallo del programa y hay que verlo
        print(f"\nLa API ha rechazado la petición (no es culpa tuya, avisa al equipo): {e.message}")
        continue
    except (anthropic.APIConnectionError, anthropic.APIStatusError):
        print("\nTaxiCo: No he podido conectar ahora mismo. Vuelve a probar en un momento.")
        continue
    except TypeError as e:  # el SDK lo lanza cuando no encuentra la clave
        if "authentication" not in str(e):
            raise
        print("\nFalta la clave de Anthropic. Ponla en ANTHROPIC_API_KEY o en agente-reservas/.env (mira el README).")
        break
    print(f"\nTaxiCo: {respuesta}")
