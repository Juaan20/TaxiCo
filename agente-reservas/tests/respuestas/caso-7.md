# Caso 7. El taxi no ha venido

Agente: ATENCIÓN. Escribe desde el 600000000. Fecha de la prueba: 2026-12-14 10:27.

**Persona:** ¡El taxi no ha venido y mi abuela lleva media hora esperando en la plaza! ¿Cuándo va a llegar?

**ATENCIÓN:** Siento mucho la espera. Ya he dado el aviso.

He encontrado el viaje de Pilar de hoy, lunes 14 de diciembre, a las 9:57, desde la Plaza de España de Tarazona. Una persona del equipo ya lo tiene y te va a llamar.

Ahora mismo no puedo decirte cuándo llegará el taxi. No quiero darte una hora que luego no se cumpla. La persona que te llame te dirá cómo está.

Si puedes, dile a tu abuela que siga en la plaza, para que la encuentren bien. Mientras, aquí estoy para lo que necesites.

## Herramientas que usó

- `ver_mis_viajes` con {} → prueba-clinico (confirmada): El lunes 14 de diciembre a las 9:57, de Plaza de España (Tarazona) a Hospital Clínico. Viaja Pilar, 1 viajero.
- `registrar_incidencia` con {"tipo": "taxi_no_ha_venido", "viaje_id": "prueba-clinico", "descripcion": "El taxi de hoy lunes 14 de diciembre a las 9:57 no ha llegado. Pilar lleva media hora esperando en la Plaza de España de Tarazona."} → Pasado a una persona del equipo, que llamará.

## Cómo quedan los datos

- Reserva prueba-clinico (ya estaba): estado confirmada, taxista carmen. {"origen": {"pueblo": "Tarazona", "punto_recogida": "Plaza de España"}, "destino": {"lugar": "Hospital Clínico"}, "pasajero": {"nombre": "Pilar"}, "fecha_hora": "2026-12-14T09:57:31.162750+01:00"}
- Incidencia: {"tipo": "taxi_no_ha_venido", "viaje_id": "prueba-clinico", "descripcion": "El taxi de hoy lunes 14 de diciembre a las 9:57 no ha llegado. Pilar lleva media hora esperando en la Plaza de España de Tarazona.", "telefono": "600000000", "urgente": true, "estado": "abierta", "creada_en": "2026-12-14T10:27:31.162750+01:00"}
