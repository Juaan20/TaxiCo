"""Cliente MCP de referencia (práctica 1c). Es la solución para rescatar a un equipo: no lo uséis antes de intentarlo con Claude Code.

Arranca servidor.py por stdio y habla con él sin llamar a Claude ni a ninguna API de pago:
  1. ListTools: pide el menú de tools (ListToolsRequest → ListToolsResult).
  2. CallTool: llama a «clasificar» sobre el mensaje 1 (CallToolRequest → CallToolResult).
Trabaja sobre una copia temporal de mensajes.json (variable de entorno BANDEJA): el ejemplo no se toca.

Ejecutarlo:   uv run ejemplo/cliente_referencia.py        (dentro de servidor-mcp/)
"""
import asyncio
import shutil
import sys
import tempfile
from contextlib import AsyncExitStack
from pathlib import Path

from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

AQUI = Path(__file__).resolve().parent
SERVIDOR = AQUI.parent / "servidor.py"


class MCPClient:
    """Vuestra clase: envuelve una ClientSession (la conexión de verdad) con funciones cómodas."""

    def __init__(self, params: StdioServerParameters):
        self._params = params
        self._pila = AsyncExitStack()   # cierra la conexión al salir, también si hay un error
        self._sesion: ClientSession | None = None

    async def __aenter__(self):
        leer, escribir = await self._pila.enter_async_context(stdio_client(self._params))   # arranca el servidor
        self._sesion = await self._pila.enter_async_context(ClientSession(leer, escribir))
        await self._sesion.initialize()                                                      # el saludo de MCP
        return self

    async def __aexit__(self, *error):
        await self._pila.aclose()

    async def list_tools(self):
        return (await self._sesion.list_tools()).tools        # ListToolsResult.tools

    async def call_tool(self, nombre: str, datos: dict):
        return await self._sesion.call_tool(nombre, datos)    # CallToolResult


async def main():
    tmp = Path(tempfile.mkdtemp())
    shutil.copy(AQUI / "mensajes.json", tmp / "mensajes.json")
    params = StdioServerParameters(
        command=sys.executable, args=[str(SERVIDOR)],
        env={"BANDEJA": str(tmp / "mensajes.json"), "BANDEJA_HTML": str(tmp / "bandeja.html")})

    async with MCPClient(params) as cliente:
        print("== ListToolsResult: el menú ==")
        for tool in await cliente.list_tools():
            print(f"- {tool.name}: {tool.description.split('. ')[0]}")

        print("\n== CallToolResult: clasificar el mensaje 1 ==")
        resultado = await cliente.call_tool("clasificar", {"id": 1, "tipo": "presupuesto", "urgente": False})
        print(resultado.content[0].text, "(error)" if resultado.isError else "")

    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    asyncio.run(main())
