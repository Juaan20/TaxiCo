"""Paso 3: pasa los encargos de encargos.md a los agentes de verdad y guarda lo que pasa en respuestas/.
Necesita la clave de Anthropic.   cd agente-reservas && uv run tests/pasar.py [números de caso]"""
import json
import re
import shutil
import sys
import tempfile
from datetime import datetime, timedelta
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parent))

import agente  # noqa: E402
import atencion  # noqa: E402
import datos  # noqa: E402
import taxista  # noqa: E402
from herramientas import MADRID  # noqa: E402


def leer_encargos():
    """{número: {titulo, agente, telefono, mensajes}} a partir de encargos.md."""
    casos = {}
    for bloque in re.split(r"^## ", (AQUI / "encargos.md").read_text(encoding="utf-8"), flags=re.M)[1:]:
        numero, titulo = re.match(r"(\d+)\. (.+)", bloque).groups()
        casos[int(numero)] = {
            "titulo": titulo,
            "agente": re.search(r"\*\*Agente:\*\* (\w+)", bloque).group(1),
            "telefono": re.search(r"\*\*Escribe:\*\*.*?(6\d{8})", bloque).group(1),
            "mensajes": re.findall(r"^\s+\d+\. «(.+)»$", bloque, flags=re.M),
        }
    return casos


def reserva(ahora, pueblo, punto, destino, cuando, pasajero, telefono, **extra):
    return {
        "servicio": "programada",
        "reserva": {"nombre": pasajero, "telefono": telefono, "relacion_con_pasajero": "familiar"},
        "pasajero": {"nombre": pasajero},
        "origen": {"pueblo": pueblo, "punto_recogida": punto},
        "destino": {"lugar": destino},
        "fecha_hora": cuando.isoformat(),
        "vuelta": None,
        "viajeros": 1,
        "necesidades": {"taxi_adaptado": False, "perro_asistencia": False, "mascota": None},
        "estado": "pendiente_confirmacion",
        "canal": "prueba",
        "creada_en": (ahora - timedelta(days=2)).isoformat(),
        **extra,
    }


def preparar(numero, base, ahora):
    """Lo que dice «Antes» en cada encargo."""
    hora = lambda dias, h, m=0: (ahora + timedelta(days=dias)).replace(hour=h, minute=m, second=0, microsecond=0)  # noqa: E731
    antes = {
        5: ("tarazona", reserva(ahora, "Tarazona", "Plaza de España", "Hospital Clínico", hora(2, 9), "Pilar", "600000000",
                                ofrecida_a={"taxista": "angel", "en": ahora.isoformat()})),
        6: ("zuera", reserva(ahora, "Zuera", "La plaza", "Zaragoza", hora(2, 10), "Carlos", "600000020",
                             ofrecida_a={"taxista": "luis", "en": ahora.isoformat()})),
        7: ("clinico", reserva(ahora, "Tarazona", "Plaza de España", "Hospital Clínico", ahora - timedelta(minutes=30), "Pilar",
                               "600000000", estado="confirmada", taxista="carmen")),
        8: ("servet", reserva(ahora, "Zuera", "La plaza", "Hospital Miguel Servet", hora(-1, 8), "Ramón", "600000013",
                              estado="confirmada", taxista="luis")),
    }
    if numero in antes:
        id, contenido = antes[numero]
        datos.guardar_reserva(f"prueba-{id}", contenido, base)


def herramientas_usadas(historial):
    """Las llamadas a herramientas y lo que contestaron, en orden."""
    resultados = {b["tool_use_id"]: b for m in historial if m["role"] == "user" and isinstance(m["content"], list)
                  for b in m["content"] if b.get("type") == "tool_result"}
    usadas = []
    for m in historial:
        if m["role"] == "assistant" and isinstance(m["content"], list):
            for b in m["content"]:
                if b.get("type") == "tool_use":
                    r = resultados.get(b["id"], {})
                    usadas.append((b["name"], b["input"], r.get("content"), r.get("is_error", False)))
    return usadas


def pasar(numero, caso, ahora):
    base = Path(tempfile.mkdtemp())
    shutil.copy(datos.BASE / "taxistas.json", base)
    (base / "solicitudes").mkdir()
    preparar(numero, base, ahora)
    antes = set(datos.reservas(base))

    historial, salida = [], [f"# Caso {numero}. {caso['titulo']}", "",
                             f"Agente: {caso['agente']}. Escribe desde el {caso['telefono']}. Fecha de la prueba: {ahora:%Y-%m-%d %H:%M}.", ""]
    for mensaje in caso["mensajes"]:
        if caso["agente"] == "RESERVAS":
            texto, historial = agente.responder(historial, mensaje, "prueba", caso["telefono"], ahora=ahora,
                                                carpeta=base / "solicitudes")
        else:
            modulo = taxista if caso["agente"] == "TAXISTA" else atencion
            texto, historial = modulo.responder(historial, mensaje, caso["telefono"], ahora=ahora, base=base)
        salida += [f"**Persona:** {mensaje}", "", f"**{caso['agente']}:** {texto}", ""]

    salida += ["## Herramientas que usó", ""]
    usadas = herramientas_usadas(historial)
    salida += [f"- `{n}` con {json.dumps(e, ensure_ascii=False)} → {'ERROR: ' if err else ''}{r}" for n, e, r, err in usadas] or ["- Ninguna."]

    salida += ["", "## Cómo quedan los datos", ""]
    cambios = []
    for id, r in datos.reservas(base).items():
        marca = "nueva" if id not in antes else "ya estaba"
        cambios.append(f"- Reserva {id} ({marca}): estado {r['estado']}, taxista {r.get('taxista')}. "
                       f"{json.dumps({k: r[k] for k in ('origen', 'destino', 'pasajero', 'fecha_hora')}, ensure_ascii=False)}")
    for carpeta in ("avisos", "incidencias"):
        for archivo in sorted((base / carpeta).glob("*.json")):
            cambios.append(f"- {carpeta[:-1].capitalize()}: {json.dumps(datos._leer(archivo), ensure_ascii=False)}")
    salida += cambios or ["- Nada guardado."]

    (AQUI / "respuestas").mkdir(exist_ok=True)
    (AQUI / "respuestas" / f"caso-{numero}.md").write_text("\n".join(salida) + "\n", encoding="utf-8")
    shutil.rmtree(base)


if __name__ == "__main__":
    casos = leer_encargos()
    assert len(casos) == 8 and all(c["mensajes"] for c in casos.values()), "encargos.md no se ha leído bien"
    elegidos = [int(n) for n in sys.argv[1:]] or sorted(casos)
    ahora = datetime.now(MADRID)
    for n in elegidos:
        print(f"Caso {n}: {casos[n]['titulo']}…", flush=True)
        pasar(n, casos[n], ahora)
    print("Hecho. Mira tests/respuestas/.")
