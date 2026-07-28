import { useEffect } from 'react';

// Este componente muestra notificaciones "Toast".
// Son pequeños mensajes que aparecen en la pantalla por un corto tiempo para confirmar una acción.
// Es una forma no intrusiva de dar feedback al usuario (ej: "Colmena guardada con éxito").

interface ToastProps {
  message: string;
  onClose: () => void;
  duration?: number; // Duración en milisegundos.
}

export const Toast = ({ message, onClose, duration = 3000 }: ToastProps) => {
  // `useEffect` es ideal para manejar lógica que depende del tiempo, como este Toast.
  useEffect(() => {
    // Creamos un temporizador que llamará a la función `onClose` después de `duration` milisegundos.
    const timer = setTimeout(() => {
      onClose();
    }, duration);

    // La función que se devuelve en `useEffect` es una función de "limpieza".
    // Se ejecuta cuando el componente se "desmonta" (desaparece de la pantalla).
    // Aquí, limpiamos el temporizador para evitar que `onClose` se llame si el
    // componente desaparece antes de tiempo. Es una buena práctica para evitar fugas de memoria.
    return () => {
      clearTimeout(timer);
    };
    // El array de dependencias `[onClose, duration]` asegura que el efecto se reinicie
    // solo si estas propiedades cambian.
  }, [onClose, duration]);

  if (!message) return null;

  return (
    // El Toast se posiciona en la parte inferior central de la pantalla.
    // `fixed` lo saca del flujo normal del documento. `z-50` lo pone por encima de otros elementos.
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 bg-gray-800 text-white py-2 px-5 rounded-full shadow-lg animate-fade-in-out">
      {message}
    </div>
  );
};