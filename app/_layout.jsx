import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { Suspense } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { ProveedorTema, useTema } from '../context/ContextoTema';

async function iniciarBD(db) {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS cuento (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      titulo TEXT NOT NULL,
      cuerpo TEXT NOT NULL DEFAULT '',
      creado TEXT NOT NULL,
      editado TEXT NOT NULL,
      favorito INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS preferencias (
      clave TEXT PRIMARY KEY,
      valor TEXT NOT NULL
    );
  `);

  const columnas = await db.getAllAsync('PRAGMA table_info(cuento)');
  if (!columnas.some((columna) => columna.name === 'favorito')) {
    await db.execAsync(
      'ALTER TABLE cuento ADD COLUMN favorito INTEGER NOT NULL DEFAULT 0;'
    );
  }
}

function Navegacion() {
  const { oscuro } = useTema();

  return (
    <>
      <StatusBar style={oscuro ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: oscuro ? '#211b29' : '#5b2a86',
          },
          headerTintColor: oscuro ? '#f4eaff' : '#fff',
        }}
      />
    </>
  );
}

export default function Layout() {
  return (
      <Suspense
        fallback={
          <View style={{ flex: 1, justifyContent: 'center' }}>
            <ActivityIndicator size="large" />
          </View>
        }
      >
        <SQLiteProvider
          databaseName="cuentero.db"
          onInit={iniciarBD}
          useSuspense
        >
          <ProveedorTema>
            <Navegacion />
          </ProveedorTema>
        </SQLiteProvider>
      </Suspense>
  );
}