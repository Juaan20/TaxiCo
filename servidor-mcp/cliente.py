"""Cliente MCP de TaxiCo (práctica 1c): habla con servidor.py sin pasar por Claude ni gastar API.

  1. ListTools: pide el menú de tools.
  2. CallTool: clasifica el mensaje 1 (Pilar, el viaje semanal de su madre desde Zuera) como presupuesto.
Usa una copia temporal de los mensajes (variable BANDEJA), así ejemplo/mensajes.json no cambia.

Ejecutarlo:   uv run cliente.py        (dentro de servidor-mcp/)
"""
import asyncio
import shutil
import sys
import tempfile
from pathlib import Path

from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

AQUI = Path(__file__).resolve().parent


async def main():
    tmp = Path(tempfile.mkdtemp())
    shutil.copy(AQUI / "ejemplo" / "mensajes.json", tmp / "mensajes.json")
    servidor = StdioServerParameters(
        command=sys.executable, args=[str(AQUI / "servidor.py")],
        env={"BANDEJA": str(tmp / "mensajes.json"), "BANDEJA_HTML": str(tmp / "bandeja.html")})

    # Arranca servidor.py como otro proceso y habla con él por stdio (su entrada y su salida)
    async with stdio_client(servidor) as (leer, escribir), ClientSession(leer, escribir) as sesion:
        await sesion.initialize()  # el saludo: cliente y servidor se presentan

        print("== Menú de tools (ListTools) ==")
        for tool in (await sesion.list_tools()).tools:
            print(f"- {tool.name}: {tool.description.split('. ')[0]}")

        print("\n== Clasificar el mensaje 1 (CallTool) ==")
        resultado = await sesion.call_tool("clasificar", {"id": 1, "tipo": "presupuesto"})
        print(resultado.content[0].text, "(error)" if resultado.isError else "")

    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    asyncio.run(main())
