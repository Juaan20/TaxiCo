// Descarga de OpenStreetMap los límites de la provincia de Zaragoza, del
// municipio de Zaragoza y la lista de pueblos, y los guarda en src/datos/.
// Uso: npm run datos
import { mkdirSync, writeFileSync } from 'node:fs';
import osmtogeojson from 'osmtogeojson';
import simplify from '@turf/simplify';

const PROVINCIA = 349030; // Provincia de Zaragoza (Wikidata Q55180)
const ZARAGOZA = 345740; // Municipio de Zaragoza (Wikidata Q10305)

const SERVIDORES = [
  'https://overpass-api.de/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
];

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

// Los servidores públicos de Overpass se saturan a menudo: se prueban todos
// y, si ninguno responde, se reintenta con una espera cada vez más larga.
async function consultar(consulta, intentos = 4) {
  for (let i = 0; i < intentos; i++) {
    for (const url of SERVIDORES) {
      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'User-Agent': 'taxico-dev' },
          body: new URLSearchParams({ data: consulta }),
        });
        if (res.ok) return await res.json();
        console.warn(`${url} respondió ${res.status}`);
      } catch (e) {
        console.warn(`${url} falló (${e.message})`);
      }
    }
    const espera = 5000 * 2 ** i;
    if (i < intentos - 1) {
      console.warn(`Reintento en ${espera / 1000} s`);
      await esperar(espera);
    }
  }
  throw new Error('Ningún servidor de Overpass respondió');
}

const redondear = (n) => Math.round(n * 1e5) / 1e5;

// Devuelve una lista de polígonos; cada polígono es una lista de anillos
// (el primero es el borde exterior, el resto agujeros) de {latitude, longitude}.
async function poligonos(idRelacion, tolerancia) {
  const osm = await consultar(`[out:json][timeout:120];(rel(${idRelacion});>;);out body;`);
  const geo = osmtogeojson(osm);
  const rasgo = geo.features.find((f) => f.id === `relation/${idRelacion}`);
  if (!rasgo) throw new Error(`No se encontró la relación ${idRelacion}`);

  const simple = simplify(rasgo, { tolerance: tolerancia, highQuality: true });
  const { type, coordinates } = simple.geometry;
  const lista = type === 'Polygon' ? [coordinates] : coordinates;

  return lista.map((anillos) =>
    anillos.map((anillo) =>
      anillo.map(([lon, lat]) => ({ latitude: redondear(lat), longitude: redondear(lon) })),
    ),
  );
}

const aId = (nombre) =>
  nombre
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

async function pueblos() {
  const osm = await consultar(
    `[out:json][timeout:150];rel(${PROVINCIA});map_to_area->.p;` +
      `rel(area.p)["boundary"="administrative"]["admin_level"="8"];out tags center;`,
  );
  return osm.elements
    .filter((e) => e.id !== ZARAGOZA)
    .map((e) => ({
      id: aId(e.tags.name),
      nombre: e.tags.name,
      osmId: e.id,
      poblacion: Number(e.tags.population) || null,
      latitude: redondear(e.center.lat),
      longitude: redondear(e.center.lon),
    }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
}

const hoy = new Date().toISOString().slice(0, 10);
const fuente = '© OpenStreetMap contributors (ODbL)';

mkdirSync('src/datos', { recursive: true });

const limites = {
  fuente,
  descargado: hoy,
  // La provincia es grande: se simplifica más que el municipio.
  provincia: await poligonos(PROVINCIA, 0.001),
  zaragoza: await poligonos(ZARAGOZA, 0.0004),
};
writeFileSync('src/datos/limites.json', JSON.stringify(limites));

const lista = await pueblos();
writeFileSync('src/datos/pueblos.json', JSON.stringify(lista, null, 2));

const puntos = (p) => p.flat(2).length;
console.log(`Provincia: ${limites.provincia.length} polígono(s), ${puntos(limites.provincia)} puntos`);
console.log(`Zaragoza: ${limites.zaragoza.length} polígono(s), ${puntos(limites.zaragoza)} puntos`);
console.log(`Pueblos: ${lista.length}`);
