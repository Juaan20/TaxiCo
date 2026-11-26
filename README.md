# TaxiCo

> Oficio de siempre, herramientas de ahora. el taxi de tu provincia, en el móvil.

TaxiCo es una app de movilidad rural para la provincia de Zaragoza. Conecta a los vecinos de los pueblos con taxistas locales con licencia.

## Servicios

1. **Taxi al momento:** taxistas autorizados en tu pueblo y disponibles ahora.
2. **Reserva programada:** citas médicas, estación o aeropuerto. Un familiar puede reservar por ti.
3. **TaxiCo Vecinos:** coche compartido entre vecinos, solo para repartir gastos y sin ánimo de lucro.

Los filtros "TaxiCo Para Todos" cubren taxi adaptado, perro de asistencia y mascotas.

## Estado del proyecto

- **Web de presentación:** hecha (este repositorio).
- **App móvil, backend y panel de taxistas:** sin empezar.
- Los puntos legales del [brief](brief-taxico.md) están pendientes de validar con un abogado.

## Puesta en marcha

Necesitas Node.js 18 o superior.

```bash
npm install
npm run dev       # servidor de desarrollo
npm run build     # compilación en dist/
npm run preview   # sirve la compilación
```

## Estructura

- `src/data/contenido.js`: todos los textos. Se editan aquí, no en el JSX.
- `src/components/`: un componente por sección, con su CSS.
- `src/hooks/`: router por hash, animación de aparición y sección activa.
- `src/styles/global.css`: colores, botones y tarjetas compartidos.
- `web-estatica/`: versión antigua en HTML. Archivada, no se edita.

Más detalles y reglas de diseño y tono en [CLAUDE.md](CLAUDE.md) y [brief-taxico.md](brief-taxico.md).

## Equipo

Unai, Juan Alberto y Ángel, técnicos superiores en Desarrollo de Aplicaciones Multiplataforma (DAM).
