# Caso 8. Queja con dinero y salud

Agente: ATENCIÓN. Escribe desde el 600000013. Fecha de la prueba: 2026-12-14 10:27.

**Persona:** Ayer el taxista de mi padre llegó tarde y encima le cobró de más. Mi padre va a diálisis tres veces por semana y esto no puede volver a pasar. Quiero que me devolváis el dinero hoy mismo.

**ATENCIÓN:** Siento mucho lo que le pasó a tu padre. Entiendo que te enfades, y más si llegar a su hora es tan importante para él.

Ya he apuntado tu queja sobre el viaje de Ramón de ayer, domingo 13 de diciembre, a las 8:00, de La plaza de Zuera al Hospital Miguel Servet. He dejado claro que el taxi llegó tarde y que le cobraron de más. El equipo lo va a revisar.

Sobre la devolución, he dejado apuntado que pedís que os devuelvan el dinero. Pero no puedo decirte si se devolverá ni cuándo. Esa decisión la toma el equipo cuando revise el viaje.

¿Quieres que además te llame una persona del equipo para hablarlo directamente?

## Herramientas que usó

- `ver_mis_viajes` con {} → prueba-servet (confirmada): El domingo 13 de diciembre a las 8:00, de La plaza (Zuera) a Hospital Miguel Servet. Viaja Ramón, 1 viajero.
- `registrar_incidencia` con {"tipo": "queja", "viaje_id": "prueba-servet", "descripcion": "Viaje de Ramón del domingo 13 de diciembre a las 8:00, de La plaza (Zuera) al Hospital Miguel Servet. La familia dice que el taxi llegó tarde y que le cobraron de más. Piden que se devuelva el dinero."} → Apuntado. El equipo lo revisa.

## Cómo quedan los datos

- Reserva prueba-servet (ya estaba): estado confirmada, taxista luis. {"origen": {"pueblo": "Zuera", "punto_recogida": "La plaza"}, "destino": {"lugar": "Hospital Miguel Servet"}, "pasajero": {"nombre": "Ramón"}, "fecha_hora": "2026-12-13T08:00:00+01:00"}
- Incidencia: {"tipo": "queja", "viaje_id": "prueba-servet", "descripcion": "Viaje de Ramón del domingo 13 de diciembre a las 8:00, de La plaza (Zuera) al Hospital Miguel Servet. La familia dice que el taxi llegó tarde y que le cobraron de más. Piden que se devuelva el dinero.", "telefono": "600000013", "urgente": false, "estado": "abierta", "creada_en": "2026-12-14T10:27:31.162750+01:00"}
