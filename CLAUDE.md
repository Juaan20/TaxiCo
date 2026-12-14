# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project status

The repository holds the product brief ([brief-taxico.md](brief-taxico.md)) and the presentation website, a React app built with Vite. The mobile app itself has not started; the brief suggests Flutter or Kotlin plus a backend (API, database, taxi-driver panel). A first Expo (React Native) prototype lives in [app-movil/](app-movil/). [web-estatica/](web-estatica/) is the archived previous HTML version of the site; don't edit it.

## Commands

- `npm install`: install dependencies.
- `npm run dev`: development server with hot reload.
- `npm run build`: production build into `dist/` (relative paths, so it works from any folder).
- `npm run preview`: serve the production build.

There is no linter or test suite. Check changes in the browser at desktop, at phone widths from 280 px (folded phones) to 430 px, in landscape (~667×375), and with `prefers-reduced-motion: reduce`. Nothing may overflow horizontally at any width.

Responsive notes: the hero is two columns only from 64rem. Below that it stacks, and below 36rem the hero buttons go full width. The phone illustration (`.escena`) is designed at 23rem and scaled with CSS `zoom` steps on narrow screens; scale it as a whole rather than resizing its parts. Below 19.5rem the header pill hides "Contacto", which stays reachable in the mobile menu.

## Website architecture

- **Content:** all copy lives in [src/data/contenido.js](src/data/contenido.js). Components only render it. Edit text there, not in JSX. Empty `email` or `telefono` render a `[pendiente]` placeholder.
- **Routing:** [src/hooks/useRuta.js](src/hooks/useRuta.js) is a tiny hash router with no dependency. `#/equipo/<id>` renders `Ficha` for that team member; any other hash (`#servicios`) renders the home page and scrolls to that section. Team member ids must match `equipo[].id`.
- **Components:** one per section in [src/components/](src/components/), each with its own CSS file. Shared tokens, buttons (`.boton--amarillo|blanco|oscuro`), cards and the `.aparece` reveal are in [src/styles/global.css](src/styles/global.css).
- **Icons:** Lucide only, mapped by name in [src/components/Icono.jsx](src/components/Icono.jsx). No emojis anywhere in the UI.
- **Font:** the system stack shows SF Pro on Apple devices, with Inter (self-hosted via `@fontsource/inter`) as the fallback. Never bundle SF Pro font files (Apple's license forbids it). Don't load fonts or scripts from external CDNs (GDPR concern).
- **Header** ([src/components/Header.jsx](src/components/Header.jsx)): a floating glass pill. A sliding pill (`pastilla__pildora`) moves under the hovered link, or under the section in view (from `useSeccionActiva`). The springy motion is a CSS overshoot curve (`--muelle`), not a JS library.
- **Hero title** ([src/components/TitularAnimado.jsx](src/components/TitularAnimado.jsx)): each letter bounces in with CSS keyframes (`letra-entra`), using per-letter `--retardo` and `--destello` variables. After `animationend`, the letter gets the `asentada` class so it can play a hover wiggle (`menea-N`). The full text is duplicated in `.solo-lectores` for screen readers. `Hero` delays what follows using `--fin-titular`.
- **Map illustration** ([src/components/MovilRural.jsx](src/components/MovilRural.jsx)): the taxi moves with SVG `animateMotion`. With reduced motion it is paused at the end state from JS, because CSS can't stop SMIL.
- **Reveal and motion:** `useReveal` adds `visible` to `.aparece` elements. Reveal offsets use the `translate` property, because `transform` is reserved for hover effects; components that set their own `transition` must keep the `opacity` and `translate` entries. Everything must still work with `prefers-reduced-motion: reduce`, which `global.css` neutralizes globally.

## What TaxiCo is

A rural mobility app for the province of Zaragoza (Aragón, Spain), outside the city itself, which is a drop-off destination only. It connects village residents with licensed local taxi drivers. Read the brief before making product or design decisions. The points below are the ones that should shape code.

### Three services, kept separate
1. **Taxi al momento**: on-demand taxi. Shows drivers who are authorised to pick up in the user's village and are available now.
2. **Reserva programada**: scheduled booking (medical appointments, station, airport) that the driver confirms. A family member can book on behalf of an elderly person, so the account holder and the passenger can be different people.
3. **TaxiCo Vecinos**: non-profit car sharing between neighbours. Riders split trip costs only, never profit. It must be presented and modelled as a separate service from taxi, not as a taxi variant.

### "TaxiCo Para Todos" accessibility filters
- On taxi services: **taxi adaptado** (wheelchair ramp, prioritised for advance bookings because there are few), **perro de asistencia** (always admitted, by law), and **acepta mascotas** (each driver chooses, with size and carrier requirements).
- On TaxiCo Vecinos: each driver states whether they accept a folding wheelchair and/or pets.

## Constraints that affect implementation

- **Do not store medical reasons for trips** (GDPR). A booking can go to a hospital, but the system must not record why.
- **Assistance dogs cannot be filterable out** on taxi services. They are always accepted (Ley 14/2023 de Aragón). Pet acceptance is a per-driver setting.
- **Per-seat charging in a taxi needs authorisation.** Don't build per-seat taxi pricing without confirming it is allowed.
- **Car sharing must stay cost-sharing only.** Pricing for TaxiCo Vecinos must not allow profit.
- **The agent server only answers allowed hosts and origins.** In [agente-reservas/servidor.py](agente-reservas/servidor.py), every endpoint calls `_ajena()` first, and new hosts go in `HOSTS`. Identity there is the phone number the browser sends, with no login: never expose it beyond 127.0.0.1 without adding one.
- **Never commit secrets or build leftovers.** No `.env`, API keys or `__pycache__`/`.pyc`; keys go in each folder's `.env`, which is git-ignored. A key that reached git history must be rotated, not just deleted.
- The legal points in the brief are still "to be validated with a lawyer". Treat them as constraints, but flag anything that depends on them.

## UI and copy

- Primary users are elderly people. Use large tap targets (48 px minimum), large type (18 px minimum, 19 px body) and high contrast. Never use the brand yellow as text colour on light backgrounds. Keep the booking flow simple enough for a relative to complete on someone else's behalf.
- All user-facing copy is in Spanish. Use a friendly, plain, local tone: address the user as *tú*, keep sentences short, and avoid jargon and anglicisms. Lead with trust ("tu taxista de siempre") rather than technology. In driver-facing copy, talk about getting more rides without changing how they work, never about "modernizing".
- For any copy, use the `voz-taxico` skill ([.claude/skills/voz-taxico/SKILL.md](.claude/skills/voz-taxico/SKILL.md)). It sets how much Aragonese (*mañico*) flavour each context allows; buttons, errors, legal text, dates and addresses get none.
- Proposed palette (not final): primary `#F2B705` (taxi yellow), accent `#C8102E` (Aragonese red), text and dark backgrounds `#2B2B2B`, background `#FAF7F0`.

@servidor-mcp/CLAUDE.md
