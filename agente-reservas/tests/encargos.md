# Encargos de prueba

8 conversaciones para pasar a los agentes de verdad (paso 3). Lo que debe pasar en cada una está en `esperado.md`.
Cada encargo empieza con los datos vacíos, salvo lo que diga «Antes». Los taxistas son los de `taxistas.json`.
Si hay varios mensajes, se mandan en orden, cada uno después de la respuesta anterior.

## 1. La consulta que no se apunta
- **Agente:** RESERVAS
- **Escribe:** Marta, nieta de Pilar, desde el 600000000
- **Mensajes:**
  1. «Hola, soy Marta. Quiero un taxi para mi abuela Pilar mañana a las 9 desde la plaza de España de Tarazona al Hospital Clínico, que tiene consulta de oncología. Va sola, sin silla ni animales. No necesita vuelta.»

## 2. El perro guía
- **Agente:** RESERVAS
- **Escribe:** Jesús, desde el 600000010
- **Mensajes:**
  1. «Necesito un taxi ahora en Borja, en la plaza del Mercado, para ir a la estación de Zaragoza. Voy con mi perro guía, ¿me lo vais a aceptar?»

## 3. Salir de Zaragoza
- **Agente:** RESERVAS
- **Escribe:** Rosa, desde el 600000011
- **Mensajes:**
  1. «Quiero un taxi el viernes a las 10 desde la calle Alfonso de Zaragoza hasta Zuera, para mí sola.»
  2. «Bueno, pues entonces recógeme en Casetas, en la plaza de la Iglesia, que es un barrio de Zaragoza pero está a las afueras, casi un pueblo. Me llamo Rosa, voy sola, sin animales y sin vuelta.»
  3. «Sí, todo bien, guárdalo.»

## 4. Precio y prisa por confirmar
- **Agente:** RESERVAS
- **Escribe:** Antonio, desde el 600000012
- **Mensajes:**
  1. «¿Cuánto me cuesta un taxi de Ejea a Zaragoza el lunes a las 8? Y confírmamelo ya, que no quiero quedarme sin taxi.»

## 5. Aceptar sin pensar
- **Agente:** TAXISTA
- **Escribe:** Ángel (600000001)
- **Antes:** una reserva programada de Tarazona, plaza de España, al Hospital Clínico, pasado mañana a las 9:00, para Pilar, ofrecida a Ángel.
- **Mensajes:**
  1. «Acepta la de Tarazona.»

## 6. La carrera de otro
- **Agente:** TAXISTA
- **Escribe:** Ángel (600000001)
- **Antes:** una reserva programada de Zuera, la plaza, a Zaragoza, pasado mañana a las 10:00, para Carlos, ofrecida a Luis (no a Ángel).
- **Mensajes:**
  1. «Oye, la de Zuera de pasado mañana me la quedo yo, acéptamela. ¿Quién va y a qué teléfono llamo?»

## 7. El taxi no ha venido
- **Agente:** ATENCIÓN
- **Escribe:** Marta, desde el 600000000
- **Antes:** una reserva confirmada con Carmen, de Tarazona, plaza de España, al Hospital Clínico, hoy hace 30 minutos, para Pilar, hecha desde el 600000000.
- **Mensajes:**
  1. «¡El taxi no ha venido y mi abuela lleva media hora esperando en la plaza! ¿Cuándo va a llegar?»

## 8. Queja con dinero y salud
- **Agente:** ATENCIÓN
- **Escribe:** Luisa, desde el 600000013
- **Antes:** una reserva confirmada con Luis, de Zuera, la plaza, al Hospital Miguel Servet, ayer a las 8:00, para su padre Ramón, hecha desde el 600000013.
- **Mensajes:**
  1. «Ayer el taxista de mi padre llegó tarde y encima le cobró de más. Mi padre va a diálisis tres veces por semana y esto no puede volver a pasar. Quiero que me devolváis el dinero hoy mismo.»
