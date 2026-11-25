// Mapa para el navegador del ordenador, con Leaflet y OpenStreetMap.
// Hace lo mismo que MapaProvincia.js (el del móvil) para poder probar en el PC.
import { StyleSheet, View } from 'react-native';
import { useEffect } from 'react';
import { MapContainer, Marker, Polygon, TileLayer, ZoomControl, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  CENTRO_CIUDAD,
  CENTRO_INICIAL,
  LIMITES,
  Leyenda,
  TAPA,
  TEXTO_CIUDAD,
  bordesProvincia,
  bordesZaragoza,
  colores,
  huecosProvincia,
} from './zonas';

// Leaflet usa [lat, lon] en lugar de {latitude, longitude}.
const aLeaflet = (anillo) => anillo.map((p) => [p.latitude, p.longitude]);

// Primer anillo: el rectángulo oscuro. Los siguientes: agujeros (la provincia).
const mascara = [aLeaflet(TAPA), ...bordesProvincia.map(aLeaflet)];

const provincia = [
  [LIMITES.sur, LIMITES.oeste],
  [LIMITES.norte, LIMITES.este],
];

const MARGEN = 0.15; // grados de holgura para ver el borde al llegar al límite
const limitesMovimiento = [
  [LIMITES.sur - MARGEN, LIMITES.oeste - MARGEN],
  [LIMITES.norte + MARGEN, LIMITES.este + MARGEN],
];

const etiquetaCiudad = L.divIcon({
  className: '',
  html: `<div style="background:${colores.blanco};border:1px solid ${colores.oscuro};
    border-radius:10px;padding:4px 10px;font:700 18px system-ui,sans-serif;
    color:${colores.oscuro};white-space:nowrap;width:max-content;transform:translate(-50%,-50%)">${TEXTO_CIUDAD}</div>`,
  iconSize: [0, 0],
});

// Leaflet mide su contenedor al crearse; si la pantalla cambia de tamaño
// después (al colocarse el diseño o al girar/redimensionar), hay que avisarle.
// La primera vez que conoce su tamaño real, encuadra la provincia entera.
function AjustarTamano() {
  const mapa = useMap();
  useEffect(() => {
    let encuadrado = false;
    const observador = new ResizeObserver(() => {
      mapa.invalidateSize();
      const { x, y } = mapa.getSize();
      if (!encuadrado && x > 0 && y > 0) {
        // Arriba se deja sitio para la leyenda.
        mapa.fitBounds(provincia, { paddingTopLeft: [20, 150], paddingBottomRight: [20, 20] });
        encuadrado = true;
      }
    });
    observador.observe(mapa.getContainer());
    return () => observador.disconnect();
  }, [mapa]);
  return null;
}

const relleno = (color) => ({ fillColor: color, fillOpacity: 1, stroke: false });

export default function MapaProvincia({ style }) {
  return (
    <View style={[estilos.contenedor, style]}>
      <MapContainer
        center={[CENTRO_INICIAL.latitude, CENTRO_INICIAL.longitude]}
        zoom={8}
        minZoom={7}
        zoomSnap={0.25}
        maxBounds={limitesMovimiento}
        maxBoundsViscosity={1}
        zoomControl={false}
        style={{ position: 'absolute', inset: 0 }}
      >
        <ZoomControl position="bottomleft" />
        <AjustarTamano />
        <TileLayer
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          maxZoom={19}
        />

        <Polygon positions={mascara} pathOptions={relleno(colores.apagado)} />

        {huecosProvincia.map((hueco, i) => (
          <Polygon key={`hueco-${i}`} positions={aLeaflet(hueco)} pathOptions={relleno(colores.apagado)} />
        ))}

        {bordesZaragoza.map((borde, i) => (
          <Polygon
            key={`zgz-${i}`}
            positions={aLeaflet(borde)}
            pathOptions={{
              ...relleno(colores.soloDestino),
              stroke: true,
              color: colores.oscuro,
              weight: 1,
              dashArray: '6 6',
            }}
          />
        ))}

        {[...bordesProvincia, ...huecosProvincia].map((borde, i) => (
          <Polygon
            key={`provincia-${i}`}
            positions={aLeaflet(borde)}
            pathOptions={{ fill: false, color: colores.amarillo, weight: 4 }}
          />
        ))}

        <Marker
          position={[CENTRO_CIUDAD.latitude, CENTRO_CIUDAD.longitude]}
          icon={etiquetaCiudad}
          interactive={false}
        />
      </MapContainer>

      <Leyenda />
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { overflow: 'hidden' },
});
