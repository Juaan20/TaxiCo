"""Simulador de WhatsApp en la terminal, para probar el agente sin conectar nada.   uv run chat.py"""
import anthropic

from agente import responder

print("Simulador de TaxiCo. Escribe como lo harías por WhatsApp. Para terminar, escribe «salir».")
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
