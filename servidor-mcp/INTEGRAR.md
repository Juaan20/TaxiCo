# Integrar el scaffold `servidor-mcp/` en el repo de la startup

**Para Claude Code.** El equipo te pedirá algo como: «Integra el scaffold de `<ruta o url>` en nuestro repo siguiendo su INTEGRAR.md». Sigue estos pasos en orden, enseña el plan antes de tocar nada y no hagas nada más.

## Qué es

Una carpeta autocontenida (Python, con uv) con un servidor MCP de ejemplo (la bandeja de mensajes del formulario de contacto) y las piezas de un RAG. Se usa en la sesión 5 del curso:
- **Práctica 1:** el equipo adapta la bandeja de clientes (`servidor.py` y `ejemplo/mensajes.json`) a su startup y escribe su propio cliente MCP (`cliente.py`). Si un equipo se atasca, `ejemplo/cliente_referencia.py` es una solución que funciona: `uv run ejemplo/cliente_referencia.py`, dentro de `servidor-mcp/`.
- **Práctica 2:** el equipo indexa su documentación y añade la tool `buscar_docs`.

**No la adaptes tú ahora:** eso lo hacen ellos en las prácticas.

## Reglas

- **No toques la web.** Ni sus HTML, CSS y JS, ni su `package.json` o sus dependencias si las tiene. El scaffold vive aparte, en `servidor-mcp/`, con sus propias dependencias.
- **Nunca leas ni muestres un `.env`.** Si hace falta crearlo, cópialo de `.env.example` y deja que el equipo pegue las claves.
- Si algo del repo no encaja con estos pasos (ya existe una carpeta `servidor-mcp/`…), para y pregunta.

## Pasos

1. **Copia la carpeta** `servidor-mcp/` a la raíz del repo, tal cual, con `ejemplo/` incluida: sirve para probar.
2. **`.gitignore` de la raíz:** añade estas dos líneas si no están ya:
   ```
   servidor-mcp/.env
   servidor-mcp/.venv/
   ```
3. **Instala:** en la terminal, dentro de `servidor-mcp/`, ejecuta `uv sync`.
4. **Claves:** copia `.env.example` como `.env` (dentro de `servidor-mcp/`). No lo abras: el equipo pega las claves.
5. **Comprueba que funciona sin claves**, dentro de `servidor-mcp/`:
   ```
   uv run rag/indexar.py --solo-bm25
   uv run rag/buscar.py "PER-03" --solo-bm25
   ```
   El primero crea `indice.json` con el manual de `manual/` y el segundo tiene que devolver primero el chunk de permisos. **Borra después `indice.json`:** el bueno se crea en la práctica 2.
   Para probar también la bandeja: `uv run test_servidor.py` (usa una copia temporal de los mensajes). Si `uv` crea un `uv.lock` que no existía, bórralo.
6. **El manual:** `servidor-mcp/manual/` trae el manual del nuevo empleado de Cierzo Labs, que es lo que indexarán en la práctica 2. No lo cambies ni crees `manual/07-nuestra-startup.md`: esas tres secciones las escribe el equipo a mano en clase.
7. **CLAUDE.md:** añade al final del `CLAUDE.md` de la raíz del repo (créalo si no existe) esta línea, tal cual:
   `@servidor-mcp/CLAUDE.md`. No cambies `servidor-mcp/CLAUDE.md`.
8. **Resume** al equipo qué has hecho en tres líneas y recuérdale:
   - el Inspector se abre con `uv run mcp dev servidor.py` (dentro de `servidor-mcp/`);
   - la bandeja lee `ejemplo/mensajes.json` y escribe el tablero en `ejemplo/web/bandeja.html`; en la práctica 1 apuntarán a su repo con las variables de entorno `BANDEJA` y `BANDEJA_HTML`;
   - `rag/indexar.py` tiene la función `trocear()` vacía a propósito: en la práctica 2 se la piden a Claude y la comprueban con `uv run rag/test_trocear.py`. Si se atascan, la solución está en `ejemplo/trocear_referencia.py`.
   - `rag/buscar.py` tiene la función `rrf()` vacía a propósito: en la práctica 2 se la piden a Claude y la comprueban con `uv run rag/test_rrf.py`.

## Si el repo usa algo distinto

- **La web usa un framework o un bundler** (Vite, React…): no cambia nada. `servidor-mcp/` es independiente; solo comprueba que el bundler no intente procesar `servidor-mcp/`. Si lo hace, exclúyelo en su configuración y avisa al equipo.
- **No tienen la CLI `claude`** (solo la extensión de VS Code): copia `mcp.json.ejemplo` a la raíz del repo como `.mcp.json`. Claude Code lo leerá al reiniciar.
