import { createContext, useContext, useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';

const ContextoTema = createContext(null);
const modosValidos = ['sistema', 'claro', 'oscuro'];

export function ProveedorTema({ children }) {
  const db = useSQLiteContext();
  const temaSistema = useColorScheme();
  const [modo, setModo] = useState('sistema');

  useEffect(() => {
    let activo = true;

    async function cargarModo() {
      const preferencia = await db.getFirstAsync(
        'SELECT valor FROM preferencias WHERE clave = ?',
        ['tema']
      );

      if (activo && modosValidos.includes(preferencia?.valor)) {
        setModo(preferencia.valor);
      }
    }

    cargarModo();

    return () => {
      activo = false;
    };
  }, [db]);

  async function cambiarModo(nuevoModo) {
    if (!modosValidos.includes(nuevoModo)) return;

    await db.runAsync(
      'INSERT OR REPLACE INTO preferencias (clave, valor) VALUES (?, ?)',
      ['tema', nuevoModo]
    );
    setModo(nuevoModo);
  }

  const oscuro =
    modo === 'oscuro' || (modo === 'sistema' && temaSistema === 'dark');

  return (
    <ContextoTema.Provider value={{ modo, oscuro, cambiarModo }}>
      {children}
    </ContextoTema.Provider>
  );
}

export function useTema() {
  const contexto = useContext(ContextoTema);
  if (!contexto) {
    throw new Error('useTema debe usarse dentro de ProveedorTema.');
  }
  return contexto;
}