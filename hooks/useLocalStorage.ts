import { useState, useEffect } from 'react';

// Este es un "Custom Hook" (un gancho personalizado) de React.
// Los hooks son funciones que nos permiten "engancharnos" a características de React, como el estado.
// Este hook en particular, `useLocalStorage`, nos permite crear una variable de estado
// que se guarda automáticamente en el `localStorage` del navegador.
// El `localStorage` es un pequeño almacenamiento de texto en el navegador que persiste
// incluso si se cierra la pestaña o el navegador (como una mini base de datos local).
// Es una forma de simular la persistencia de Room en una app web.

// La función es genérica (<T>), lo que significa que puede trabajar con cualquier tipo de dato.
function useLocalStorage<T,>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] {
  
  // 1. Creamos el estado interno usando `useState`.
  //    `useState` es el hook más básico de React para manejar estado. Devuelve:
  //    a) El valor actual del estado (`storedValue`).
  //    b) Una función para actualizar ese valor (`setStoredValue`).
  //    Le pasamos una función para determinar el valor inicial.
  const [storedValue, setStoredValue] = useState<T>(() => {
    console.log(`[LocalStorage] Initializing state for key: "${key}"`);
    try {
      // Intentamos obtener el valor del localStorage usando la 'key' (llave) que nos pasaron.
      const item = window.localStorage.getItem(key);
      // Si hay algo guardado, lo 'parseamos' (convertimos de texto a objeto JavaScript).
      // Si no hay nada, usamos el 'initialValue' (valor inicial) que nos pasaron.
      if (item) {
        console.log(`[LocalStorage] Found value for key: "${key}"`);
        return JSON.parse(item);
      } else {
        console.log(`[LocalStorage] No value found for key: "${key}". Using initial value.`);
        return initialValue;
      }
    } catch (error) {
      // Si hay un error (ej: el JSON es inválido), lo mostramos en la consola
      // y devolvemos el valor inicial para que la app no se rompa.
      console.error(`[CRITICAL ERROR] Failed to parse localStorage for key: "${key}"`, error);
      return initialValue;
    }
  });

  // 2. Usamos `useEffect` para guardar el valor en localStorage cada vez que cambia.
  //    `useEffect` es un hook que ejecuta "efectos secundarios" (código que interactúa
  //    con el exterior del componente, como APIs, o en este caso, localStorage).
  //    El array `[key, storedValue]` al final se llama "array de dependencias".
  //    Significa que el código dentro de useEffect se volverá a ejecutar SOLO si
  //    `key` o `storedValue` cambian.
  useEffect(() => {
    try {
      console.log(`[LocalStorage] Attempting to write to key: "${key}"`);
      // Convertimos el valor a un string en formato JSON para poder guardarlo.
      const valueToStore = JSON.stringify(storedValue);
      // Guardamos el valor en localStorage.
      window.localStorage.setItem(key, valueToStore);
      console.log(`[LocalStorage] Successfully wrote to key: "${key}"`);
    } catch (error) {
      // Si hay un error, lo mostramos.
      console.error(`[CRITICAL ERROR] Failed to write to localStorage for key: "${key}"`, error);
    }
  }, [key, storedValue]);

  // 3. Devolvemos el valor actual y la función para actualizarlo, igual que haría `useState`.
  //    Así, desde fuera, este hook se usa exactamente igual que un `useState` normal,
  //    pero con la "magia" de que guarda todo en el navegador.
  return [storedValue, setStoredValue];
}

export default useLocalStorage;