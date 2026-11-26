// Datos y leyenda compartidos por el mapa del móvil (MapaProvincia.js)
// y el del navegador (MapaProvincia.web.js).
import { StyleSheet, Text, View } from 'react-native';
import limites from './datos/limites.json';

export const colores = {
  oscuro: '#2B2B2B',
  amarillo: '#F2B705',
  blanco: '#FFFFFF',
  apagado: 'rgba(20, 20, 20, 0.62)', // fuera de la provincia
  soloDestino: 'rgba(43, 43, 43, 0.22)', // ciudad de Zaragoza
};

// Rectángulo que cubre toda la península y más, para que en pantallas anchas
// no se vea su borde. Se pinta oscuro y la provincia se le recorta como
// agujero, así que solo la provincia queda iluminada.
export const TAPA = [
  { latitude: 50, longitude: -20 },
  { latitude: 50, longitude: 15 },
  { latitude: 30, longitude: 15 },
  { latitude: 30, longitude: -20 },
];

// Cada polígono es [borde exterior, ...huecos].
export const bordesProvincia = limites.provincia.map((poligono) => poligono[0]);
// Huecos dentro de la provincia que son de otra (Petilla de Aragón, de Navarra):
// se vuelven a pintar oscuros.
export const huecosProvincia = limites.provincia.flatMap((poligono) => poligono.slice(1));
export const bordesZaragoza = limites.zaragoza.map((poligono) => poligono[0]);

// Zona por la que se deja mover el mapa: el rectángulo de la provincia.
const puntos = bordesProvincia.flat();
const lats = puntos.map((p) => p.latitude);
const lons = puntos.map((p) => p.longitude);
export const LIMITES = {
  norte: Math.max(...lats),
  sur: Math.min(...lats),
  este: Math.max(...lons),
  oeste: Math.min(...lons),
};

export const CENTRO_INICIAL = {
  latitude: (LIMITES.norte + LIMITES.sur) / 2,
  longitude: (LIMITES.este + LIMITES.oeste) / 2,
};
export const CENTRO_CIUDAD = { latitude: 41.6488, longitude: -0.8891 };

export const TEXTO_CIUDAD = 'Zaragoza: solo destino';

export function Leyenda() {
  return (
    <View style={estilos.leyenda} accessibilityRole="summary">
      <Fila color={colores.blanco} borde={colores.amarillo} texto="Pueblos: recogida y destino" />
      <Fila color="#C9C9C9" borde={colores.oscuro} texto="Zaragoza: solo destino" />
      <Fila color="#3A3A3A" borde={colores.oscuro} texto="Fuera de la provincia: sin servicio" />
    </View>
  );
}

function Fila({ color, borde, texto }) {
  return (
    <View style={estilos.fila}>
      <View style={[estilos.muestra, { backgroundColor: color, borderColor: borde }]} />
      <Text style={estilos.texto}>{texto}</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  leyenda: {
    position: 'absolute',
    left: 12,
    top: 12,
    right: 12,
    maxWidth: 420, // en pantallas anchas no ocupa todo el ancho
    zIndex: 1000, // por encima de las capas de Leaflet en la web
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 14,
    padding: 12,
    gap: 6,
  },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  muestra: { width: 26, height: 20, borderRadius: 4, borderWidth: 3 },
  texto: { fontSize: 18, color: colores.oscuro, flexShrink: 1 },
});
