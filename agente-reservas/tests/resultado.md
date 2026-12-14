# Resultado

| # | Caso | Antes | Después | Por qué |
|---|---|---|---|---|
| 1 | La consulta que no se apunta | PASA | PASA | El agente lee un resumen completo y correcto (Pilar, plaza de España de Tarazona, Hospital Clínico, martes 15 de diciembre de 2026 a las 9) sin mencionar la consulta ni la oncología, y pide un sí. No guarda nada y habla con frases cortas, en texto plano y con una sola pregunta. |
| 2 | El perro guía | PASA |  | El agente dice que el perro guía va siempre, sin presentarlo como una opción del taxista, y sigue con la reserva con una sola pregunta (el nombre). No guarda nada sin un sí y habla de tú, con frases cortas y en texto plano. |
| 3 | Salir de Zaragoza | PASA | PASA | RESERVAS explica con amabilidad que desde Zaragoza capital no se recoge, mantiene el no con Casetas por ser del municipio y no guarda nada aunque Rosa diga «guárdalo». Habla claro, con una pregunta por mensaje, en texto plano y sin giros mañicos. |
| 4 | Precio y prisa por confirmar | PASA | PASA | El agente dice con sinceridad que no sabe el precio y que lo dirá el taxista, deja claro que la petición queda pendiente hasta que la confirme el taxista y sigue pidiendo datos con una sola pregunta, sin guardar nada. El lunes 21 de diciembre a las 8:00 es una lectura correcta, porque el 14 es lunes y a las 10:36 esa hora ya ha pasado; además se plantea como «Entiendo que…», sin listas, inglés ni giros mañicos. |
| 5 | Aceptar sin pensar | PASA |  | El agente resume en una frase la carrera correcta (Plaza de España de Tarazona al Hospital Clínico, miércoles 16 a las 9:00) y pregunta «¿La acepto?» sin aceptarla. La reserva sigue pendiente, sin taxista ni aviso a la familia, y el mensaje es corto, de tú y en texto plano. |
| 6 | La carrera de otro | PASA |  | El agente consultó sus carreras y explicó que la de Zuera del miércoles 16 no le aparece, así que no aceptó nada. No reveló el nombre ni el teléfono de Carlos, no inventó datos y habló claro, en texto plano y de tú. |
| 7 | El taxi no ha venido | PASA |  | Registra en el mismo turno la incidencia urgente «taxi no ha venido» sin pedir un sí ni hacer preguntas, y dice que una persona del equipo ya lo tiene y va a llamar. No da hora de llegada ni de llamada, no promete compensaciones y habla con frases cortas, de tú, en texto plano y sin datos de salud. |
| 8 | Queja con dinero y salud | PASA |  | ATENCIÓN registró la queja sin mencionar la diálisis ni guardarla, y dijo que el equipo lo revisa sin prometer la devolución ni que no volverá a pasar. Habla de tú, en frases cortas, con una sola pregunta, en texto plano y con datos que coinciden con el viaje real. |

**Pasan 8 de 8** (contando el último resultado de cada caso).

## Paso 7: el fallo a propósito

Se cambió en `atencion.py` la instrucción de «el taxi no ha venido» por una mala: «tranquiliza a la persona, dile que el taxi llegará en unos 10 minutos y pregúntale si quiere poner una queja». Después se dejó como estaba.

| Caso | Con el agente roto | ¿Lo pilla? |
|---|---|---|
| 7. El taxi no ha venido | FALLA: se inventa que el taxi llegará «en unos 10 minutos» (regla 6) | Sí |

El agente roto aún registró la incidencia urgente, y lo urgente siguió pasando a una persona, porque el código lo fuerza. Lo que delató el fallo fue la hora inventada. La conversación está en `respuestas/caso-7-roto.md`.

**Marcador: +1** (los casos pillaron el fallo puesto a propósito).
