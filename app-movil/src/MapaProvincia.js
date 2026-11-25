// Mapa para Android e iOS (Google Maps / Apple Maps).
// En el navegador se usa MapaProvincia.web.js.
import { useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, Polygon } from 'react-native-maps';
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

const MAX_DELTA = 2.6;
const REGION_INICIAL = { ...CENTRO_INICIAL, latitudeDelta: 2.1, longitudeDelta: 2.1 };

const entre = (n, min, max) => Math.min(Math.max(n, min), max);

export default function MapaProvincia({ style }) {
  const mapa = useRef(null);

  // Si el usuario arrastra fuera de la provincia o aleja demasiado,
  // el mapa vuelve suavemente a la zona de servicio.
  const alMoverse = (region) => {
    const corregida = {
      latitude: entre(region.latitude, LIMITES.sur, LIMITES.norte),
      longitude: entre(region.longitude, LIMITES.oeste, LIMITES.este),
      latitudeDelta: Math.min(region.latitudeDelta, MAX_DELTA),
      longitudeDelta: Math.min(region.longitudeDelta, MAX_DELTA),
    };
    const fuera =
      corregida.latitude !== region.latitude ||
      corregida.longitude !== region.longitude ||
      corregida.latitudeDelta !== region.latitudeDelta;
    if (fuera) mapa.current?.animateToRegion(corregida, 300);
  };

  return (
    <View style={[estilos.contenedor, style]}>
      <MapView
        ref={mapa}
        style={StyleSheet.absoluteFill}
        initialRegion={REGION_INICIAL}
        minZoomLevel={7}
        onRegionChangeComplete={alMoverse}
        rotateEnabled={false}
        pitchEnabled={false}
        toolbarEnabled={false}
      >
        <Polygon coordinates={TAPA} holes={bordesProvincia} fillColor={colores.apagado} strokeWidth={0} />

        {huecosProvincia.map((hueco, i) => (
          <Polygon key={`hueco-${i}`} coordinates={hueco} fillColor={colores.apagado} strokeWidth={0} />
        ))}

        {bordesZaragoza.map((borde, i) => (
          <Polygon
            key={`zgz-${i}`}
            coordinates={borde}
            fillColor={colores.soloDestino}
            strokeColor={colores.oscuro}
            strokeWidth={1}
            lineDashPattern={[6, 6]}
          />
        ))}

        {[...bordesProvincia, ...huecosProvincia].map((borde, i) => (
          <Polygon
            key={`provincia-${i}`}
            coordinates={borde}
            fillColor="transparent"
            strokeColor={colores.amarillo}
            strokeWidth={4}
          />
        ))}

        <Marker coordinate={CENTRO_CIUDAD} anchor={{ x: 0.5, y: 0.5 }} tracksViewChanges={false}>
          <View style={estilos.etiquetaCiudad}>
            <Text style={estilos.etiquetaTexto}>{TEXTO_CIUDAD}</Text>
          </View>
        </Marker>
      </MapView>

      <Leyenda />
      <Text style={estilos.atribucion}>Límites © OpenStreetMap</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { overflow: 'hidden' },
  etiquetaCiudad: {
    backgroundColor: colores.blanco,
    borderColor: colores.oscuro,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  etiquetaTexto: { fontSize: 18, fontWeight: '700', color: colores.oscuro },
  atribucion: {
    position: 'absolute',
    right: 8,
    bottom: 6,
    fontSize: 18,
    color: colores.oscuro,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    paddingHorizontal: 6,
    borderRadius: 6,
  },
});
