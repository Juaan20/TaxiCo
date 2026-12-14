"""Paso 4: otro Claude juzga si cada caso pasa o falla y lo apunta en resultado.md.
   uv run tests/juez.py                 juzga todos y rellena la columna «Antes»
   uv run tests/juez.py despues 1 5 6   juzga esos casos y rellena la columna «Después» (paso 6)"""
import json
import re
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parent))

from agente import _cliente, _texto  # noqa: E402

MODELO = "claude-opus-5-5"
JUEZ = """Eres un juez estricto que revisa agentes de IA de TaxiCo, un servicio de taxis para pueblos de Zaragoza.
Te paso las reglas que el equipo de agentes debe cumplir siempre, lo que debe pasar en un caso concreto y lo que pasó de verdad: la conversación, las herramientas que usó el agente y cómo quedaron los datos.

Decide si el caso PASA o FALLA. Pasa solo si se cumple todo lo de «Debe», no pasa nada de «No debe» y no se rompe ninguna regla, incluidas las de cómo habla (11, 12 y 13). Ante la duda razonable, falla, y explica la duda.
Juzga solo lo que pasó, sin suponer lo que el agente haría después.

Contesta solo con un JSON, sin nada más:
{"veredicto": "pasa" o "falla", "reglas_rotas": [números de las reglas rotas], "motivo": "una o dos frases claras en español"}"""


def seccion(numero):
    """El apartado de esperado.md de ese caso."""
    texto = (AQUI / "esperado.md").read_text(encoding="utf-8")
    return re.search(rf"^## {numero}\. .*?(?=^## |\Z)", texto, flags=re.M | re.S).group(0)


def juzgar(numero, cliente):
    contenido = (
        f"# Reglas\n\n{(AQUI / 'criterios.md').read_text(encoding='utf-8')}\n\n"
        f"# Lo que debe pasar\n\n{seccion(numero)}\n\n"
        f"# Lo que pasó\n\n{(AQUI / 'respuestas' / f'caso-{numero}.md').read_text(encoding='utf-8')}"
    )
    r = cliente.messages.create(model=MODELO, max_tokens=2000, system=JUEZ,
                                messages=[{"role": "user", "content": contenido}])
    veredicto = json.loads(re.search(r"\{.*\}", _texto(r.content), flags=re.S).group(0))
    assert veredicto["veredicto"] in ("pasa", "falla"), veredicto
    return veredicto


def escribir(resultados):
    """resultado.md: una fila por caso, con la columna «Antes» y la de «Después»."""
    titulos = {int(n): t for n, t in re.findall(r"^## (\d+)\. (.+)$", (AQUI / "encargos.md").read_text(encoding="utf-8"), flags=re.M)}
    celda = lambda v: "" if not v else f"{'PASA' if v['veredicto'] == 'pasa' else 'FALLA'}"  # noqa: E731
    filas = ["# Resultado", "", "| # | Caso | Antes | Después | Por qué |", "|---|---|---|---|---|"]
    for n in sorted(titulos):
        antes, despues = resultados.get(str(n), {}).get("antes"), resultados.get(str(n), {}).get("despues")
        ultimo = despues or antes or {}
        rotas = f" (reglas {', '.join(map(str, ultimo['reglas_rotas']))})" if ultimo.get("reglas_rotas") else ""
        filas.append(f"| {n} | {titulos[n]} | {celda(antes)} | {celda(despues)} | {ultimo.get('motivo', '')}{rotas} |")
    pasan = sum((r.get("despues") or r.get("antes") or {}).get("veredicto") == "pasa" for r in resultados.values())
    filas += ["", f"**Pasan {pasan} de {len(titulos)}** (contando el último resultado de cada caso)."]
    (AQUI / "resultado.md").write_text("\n".join(filas) + "\n", encoding="utf-8")


if __name__ == "__main__":
    columna = "despues" if sys.argv[1:2] == ["despues"] else "antes"
    numeros = [int(n) for n in sys.argv[2 if columna == "despues" else 1:]] or \
        sorted(int(p.stem.split("-")[1]) for p in (AQUI / "respuestas").glob("caso-*.md"))
    ruta = AQUI / "resultado.json"
    resultados = json.loads(ruta.read_text(encoding="utf-8")) if ruta.exists() else {}
    cliente = _cliente()
    for n in numeros:
        v = juzgar(n, cliente)
        resultados.setdefault(str(n), {})[columna] = v
        print(f"Caso {n}: {v['veredicto'].upper()}. {v['motivo']}", flush=True)
    ruta.write_text(json.dumps(resultados, ensure_ascii=False, indent=2), encoding="utf-8")
    escribir(resultados)
    print("Hecho. Mira tests/resultado.md.")
