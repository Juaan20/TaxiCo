import { SafeAreaView, StatusBar, StyleSheet, Text, View } from 'react-native';
import MapaProvincia from './src/MapaProvincia';

const colores = {
  amarillo: '#F2B705',
  oscuro: '#2B2B2B',
  fondo: '#FAF7F0',
};

export default function App() {
  return (
    <SafeAreaView style={estilos.pantalla}>
      <StatusBar barStyle="dark-content" />
      <View style={estilos.cabecera}>
        <Text style={estilos.logo}>TaxiCo</Text>
      </View>
      <MapaProvincia style={estilos.mapa} />
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colores.fondo },
  cabecera: {
    backgroundColor: colores.amarillo,
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  logo: { fontSize: 24, fontWeight: '800', color: colores.oscuro },
  mapa: { flex: 1 },
});
