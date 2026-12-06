import { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  Pressable,
  Alert,
  StyleSheet,
} from 'react-native';
import { Stack, useRouter, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useTema } from '../context/ContextoTema';

export default function Lista() {
  const db = useSQLiteContext();
  const router = useRouter();
  const { oscuro } = useTema();

  const [cuentos, setCuentos] = useState([]);
  const [busqueda, setBusqueda] = useState('');

  useFocusEffect(
    useCallback(() => {
      let activo = true;

      async function cargar() {
        const filas = await db.getAllAsync(
          'SELECT id, titulo, cuerpo, editado, favorito FROM cuento WHERE titulo LIKE ? ORDER BY favorito DESC, editado DESC',
          [`%${busqueda}%`]
        );

        if (activo) setCuentos(filas);
      }

      cargar();

      return () => {
        activo = false;
      };
    }, [db, busqueda])
  );

  async function alternarFavorito(cuento) {
    const favorito = cuento.favorito ? 0 : 1;
    await db.runAsync(
      'UPDATE cuento SET favorito = ? WHERE id = ?',
      [favorito, cuento.id]
    );
    setCuentos((actuales) =>
      actuales
        .map((actual) =>
          actual.id === cuento.id ? { ...actual, favorito } : actual
        )
        .sort(
          (a, b) =>
            Number(b.favorito) - Number(a.favorito) ||
            b.editado.localeCompare(a.editado)
        )
    );
  }

  function confirmarBorrado(cuento) {
    Alert.alert(
      'Eliminar cuento',
      `¿Deseas eliminar "${cuento.titulo}"? Esta acción no se puede deshacer.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar este cuento',
          style: 'destructive',
          onPress: async () => {
            await db.runAsync('DELETE FROM cuento WHERE id = ?', [cuento.id]);
            setCuentos((actuales) =>
              actuales.filter((actual) => actual.id !== cuento.id)
            );
          },
        },
      ]
    );
  }

  return (
    <View
      style={[
        styles.contenedor,
        oscuro && styles.contenedorOscuro,
      ]}
    >
      <Stack.Screen
        options={{
          title: 'Cuentero',
          headerRight: () => (
            <Pressable onPress={() => router.push('/ajustes')}>
              <Text style={{ color: '#fff', fontSize: 16 }}>
                Ajustes
              </Text>
            </Pressable>
          ),
        }}
      />

      {/* CONTADOR DE CUENTOS - T1 */}
      <Text
        style={[
          styles.contador,
          oscuro && styles.textoOscuro,
        ]}
      >
        Mis cuentos: {cuentos.length}
      </Text>

      {/* BUSCADOR - T6 */}
      <TextInput
        style={[
          styles.busqueda,
          oscuro && styles.inputOscuro,
        ]}
        placeholder="Buscar por título..."
        placeholderTextColor={oscuro ? '#aaa' : '#777'}
        value={busqueda}
        onChangeText={setBusqueda}
      />

      <FlatList
        data={cuentos}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        ListEmptyComponent={
          <Text
            style={[
              styles.vacio,
              oscuro && styles.textoOscuro,
            ]}
          >
            No se encontraron cuentos.
          </Text>
        }
        renderItem={({ item }) => (
          <View
            style={[
              styles.tarjeta,
              oscuro && styles.tarjetaOscura,
            ]}
          >
            <View style={styles.tarjetaCabecera}>
              <Pressable
                style={styles.tarjetaContenido}
                onPress={() => router.push(`/cuento/${item.id}`)}
              >
                <Text
                  style={[
                    styles.tarjetaTitulo,
                    oscuro && styles.tarjetaTituloOscuro,
                  ]}
                >
                  {item.titulo}
                </Text>

                <Text
                  style={[
                    styles.tarjetaCuerpo,
                    oscuro && styles.textoClaro,
                  ]}
                  numberOfLines={2}
                >
                  {item.cuerpo}
                </Text>
              </Pressable>

              <Pressable
                style={styles.favorito}
                onPress={() => alternarFavorito(item)}
                accessibilityRole="button"
                accessibilityLabel={
                  item.favorito
                    ? 'Quitar de favoritos'
                    : 'Marcar como favorito'
                }
                accessibilityState={{ selected: Boolean(item.favorito) }}
              >
                <Text
                  style={[
                    styles.estrella,
                    item.favorito ? styles.estrellaActiva : styles.estrellaInactiva,
                    oscuro && !item.favorito && styles.estrellaOscura,
                  ]}
                >
                  {item.favorito ? '★' : '☆'}
                </Text>
              </Pressable>
            </View>

            <View style={styles.tarjetaPie}>
              <Text
                style={[
                  styles.tarjetaFecha,
                  oscuro && styles.tarjetaFechaOscura,
                ]}
              >
                {new Date(item.editado).toLocaleDateString('es-PE')}
              </Text>
              <Pressable
                style={styles.botonEliminar}
                onPress={() => confirmarBorrado(item)}
                accessibilityRole="button"
              >
                <Text
                  style={[
                    styles.textoEliminar,
                    oscuro && styles.textoEliminarOscuro,
                  ]}
                >
                  Eliminar este cuento
                </Text>
              </Pressable>
            </View>
          </View>
        )}
      />

      <Pressable
        style={styles.boton}
        onPress={() => router.push('/cuento/nuevo')}
      >
        <Text style={styles.botonTexto}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: '#f7f5f0',
  },

  contenedorOscuro: {
    backgroundColor: '#121212',
  },

  contador: {
    fontSize: 18,
    fontWeight: '600',
    color: '#5b2a86',
    paddingHorizontal: 16,
    paddingTop: 16,
  },

  textoOscuro: {
    color: '#fff',
  },

  busqueda: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 12,
    marginHorizontal: 16,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#e8e2d5',
    color: '#222',
  },

  inputOscuro: {
    backgroundColor: '#2a2a2a',
    borderColor: '#444',
    color: '#fff',
  },

  tarjeta: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e8e2d5',
  },

  tarjetaCabecera: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },

  tarjetaContenido: {
    flex: 1,
  },

  favorito: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -8,
    marginRight: -8,
  },

  estrella: {
    fontSize: 27,
    lineHeight: 32,
  },

  estrellaActiva: {
    color: '#e5a900',
  },

  estrellaInactiva: {
    color: '#8b8291',
  },

  estrellaOscura: {
    color: '#c2b8ca',
  },

  tarjetaOscura: {
    backgroundColor: '#242424',
    borderColor: '#444',
  },

  tarjetaTitulo: {
    fontSize: 16,
    fontWeight: '600',
    color: '#5b2a86',
  },

  tarjetaTituloOscuro: {
    color: '#d8b8f0',
  },

  tarjetaCuerpo: {
    fontSize: 14,
    color: '#55465f',
    marginTop: 6,
    lineHeight: 20,
  },

  textoClaro: {
    color: '#ddd',
  },

  tarjetaFecha: {
    fontSize: 12,
    color: '#83758d',
    marginTop: 4,
  },

  tarjetaFechaOscura: {
    color: '#b9adbf',
  },

  tarjetaPie: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 4,
  },

  botonEliminar: {
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: 8,
  },

  textoEliminar: {
    color: '#a4161a',
    fontSize: 13,
    fontWeight: '600',
  },

  textoEliminarOscuro: {
    color: '#ff8585',
  },

  vacio: {
    textAlign: 'center',
    color: '#83758d',
    marginTop: 40,
  },

  boton: {
    position: 'absolute',
    right: 20,
    bottom: 28,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#5b2a86',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
  },

  botonTexto: {
    color: '#fff',
    fontSize: 30,
    lineHeight: 32,
  },
});