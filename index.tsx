import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

console.log('[FLAG 2] index.tsx: Module loaded successfully.');

// Este es el punto de entrada de la aplicación, similar al 'main' en otros lenguajes.
// React utiliza un DOM virtual para hacer las actualizaciones de la interfaz de usuario más eficientes.

// 1. Buscamos el elemento HTML con el id 'root'. Este elemento está en 'index.html'
//    y es el contenedor principal de nuestra aplicación.
const rootElement = document.getElementById('root');
if (!rootElement) {
  // Si no se encuentra el elemento, lanzamos un error porque la app no puede iniciarse.
  console.error('[CRITICAL ERROR] Root element #root not found in the DOM!');
  throw new Error("No se pudo encontrar el elemento raíz para montar la aplicación.");
}

console.log('[FLAG 3] index.tsx: Found root element.');

// 2. Creamos un 'root' de React para este elemento. Esta es la nueva API de React 18
//    que permite características concurrentes (mejor rendimiento).
const root = ReactDOM.createRoot(rootElement);
console.log('[FLAG 4] index.tsx: React root created.');

// 3. 'renderizamos' (dibujamos) nuestro componente principal, <App />, dentro del 'root'.
//    <React.StrictMode> es un contenedor que ayuda a detectar problemas potenciales en la app
//    durante el desarrollo. No afecta la versión de producción.
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

console.log('[FLAG 5] index.tsx: App render has been initiated.');