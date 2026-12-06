import {
  View,
  Text,
  Pressable,
  Alert,
  StyleSheet,
} from 'react-native';
import { Stack } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { useTema } from '../context/ContextoTema';

export default function Ajustes() {
  const db = useSQLiteContext();
  const { modo, oscuro, cambiarModo } = useTema();

  async function seleccionarModo(nuevoModo) {
    try {
      await cambiarModo(nuevoModo);
    } catch {
      Alert.alert('No se pudo cambiar el tema', 'Inténtalo de nuevo.');
    }
  }

  async function exportar() {
    const cuentos = await db.getAllAsync(
      'SELECT titulo, cuerpo, creado FROM cuento ORDER BY creado ASC'
    );

    if (cuentos.length === 0) {
      Alert.alert(
        'Nada que exportar',
        'Todavía no has escrito ningún cuento.'
      );
      return;
    }

    const texto = cuentos
      .map(
        (c) =>
          `# ${c.titulo}\n(${c.creado.slice(0, 10)})\n\n${c.cuerpo}`
      )
      .join('\n\n---\n\n');

    const ruta = FileSystem.documentDirectory + 'cuentos.md';

    await FileSystem.writeAsStringAsync(ruta, texto);

    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(ruta);
    } else {
      Alert.alert('Guardado', `Archivo creado en: ${ruta}`);
    }
  }

  return (
    <View style={[styles.contenedor, oscuro && styles.contenedorOscuro]}>
      <Stack.Screen options={{ title: 'Ajustes' }} />

      <Text style={[styles.tituloSeccion, oscuro && styles.textoOscuro]}>
        Apariencia
      </Text>
      <View style={[styles.selectorTema, oscuro && styles.selectorTemaOscuro]}>
        {[
          ['sistema', 'Sistema'],
          ['claro', 'Claro'],
          ['oscuro', 'Oscuro'],
        ].map(([valor, etiqueta]) => {
          const seleccionado = modo === valor;
          return (
            <Pressable
              key={valor}
              style={[
                styles.opcionTema,
                seleccionado && styles.opcionTemaSeleccionada,
                seleccionado && oscuro && styles.opcionTemaSeleccionadaOscura,
              ]}
              onPress={() => seleccionarModo(valor)}
              accessibilityRole="radio"
              accessibilityState={{ checked: seleccionado }}
            >
              <Text
                style={[
                  styles.textoOpcionTema,
                  oscuro && styles.textoOpcionTemaOscuro,
                  seleccionado && styles.textoOpcionTemaSeleccionada,
                ]}
              >
                {etiqueta}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Pressable
        style={[styles.boton, oscuro && styles.botonOscuro]}
        onPress={exportar}
      >
        <Text style={styles.botonTexto}>
          Exportar todos mis cuentos
        </Text>
      </Pressable>

      <Text style={[styles.nota, oscuro && styles.notaOscura]}>
        Se genera un archivo Markdown con todos tus cuentos y se abre
        el menú para compartirlo.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: '#f7f5f0',
    padding: 16,
    gap: 12,
  },

  contenedorOscuro: {
    backgroundColor: '#121212',
  },

  tituloSeccion: {
    color: '#33283b',
    fontSize: 16,
    fontWeight: '600',
  },

  textoOscuro: {
    color: '#f3edf7',
  },

  selectorTema: {
    flexDirection: 'row',
    padding: 4,
    gap: 4,
    borderRadius: 10,
    backgroundColor: '#eee8f2',
  },

  selectorTemaOscuro: {
    backgroundColor: '#29242e',
  },

  opcionTema: {
    flex: 1,
    minHeight: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 7,
    paddingHorizontal: 4,
  },

  opcionTemaSeleccionada: {
    backgroundColor: '#5b2a86',
  },

  opcionTemaSeleccionadaOscura: {
    backgroundColor: '#7541a0',
  },

  textoOpcionTema: {
    color: '#44384d',
    fontSize: 14,
    fontWeight: '500',
  },

  textoOpcionTemaOscuro: {
    color: '#ded5e4',
  },

  textoOpcionTemaSeleccionada: {
    color: '#fff',
    fontWeight: '600',
  },

  boton: {
    backgroundColor: '#5b2a86',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },

  botonOscuro: {
    backgroundColor: '#7541a0',
  },

  botonTexto: {
    color: '#fff',
    fontWeight: '600',
  },

  nota: {
    color: '#83758d',
    fontSize: 13,
    lineHeight: 19,
  },

  notaOscura: {
    color: '#c0b5c8',
  },
});