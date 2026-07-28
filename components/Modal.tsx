import type { ReactNode } from 'react';

// Este es un componente reutilizable para mostrar una 'ventana modal'.
// Una modal es una ventana que aparece por encima del contenido principal de la página.
// Es útil para formularios de entrada de datos, como 'Añadir Apiario' o 'Añadir Colmena'.

// Definimos las 'props' (propiedades) que el componente Modal puede recibir.
interface ModalProps {
  isOpen: boolean; // Un booleano para controlar si la modal está visible o no.
  onClose: () => void; // Una función que se llamará cuando el usuario quiera cerrar la modal.
  title: string; // El título que se mostrará en la cabecera de la modal.
  children: ReactNode; // 'children' es una prop especial en React. Se refiere a cualquier
                       // elemento que pongas DENTRO de las etiquetas <Modal>...</Modal>.
  footer?: ReactNode; // NUEVO: Un prop opcional para un pie de página fijo.
  containerClassName?: string; // Clase opcional para el contenedor principal de la modal.
}

// El componente funcional.
export const Modal = ({ isOpen, onClose, title, children, footer, containerClassName }: ModalProps) => {
  // Si `isOpen` es falso, no renderizamos nada (devolvemos `null`).
  if (!isOpen) {
    return null;
  }

  // Si `isOpen` es verdadero, renderizamos la estructura de la modal.
  // Usamos clases de Tailwind CSS para el estilo.
  return (
    // Fondo oscuro semi-transparente que cubre toda la pantalla.
    <div 
      className={`fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 transition-opacity ${containerClassName}`}
      onClick={onClose}
    >
      {/* El contenedor principal de la modal. */}
      <div 
        className="bg-white rounded-lg shadow-2xl w-full max-w-lg m-4 flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera de la modal (no cambia) */}
        <div className="flex-shrink-0 flex justify-between items-center border-b p-4 md:p-6">
          <h3 className="text-2xl font-semibold text-gray-800">{title}</h3>
          <button 
            onClick={onClose} 
            className="text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Cerrar modal"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>
        
        {/* Área de contenido principal. AHORA ES RESPONSABLE DEL SCROLL. */}
        <div className="flex-grow overflow-y-auto p-4 md:p-6">
          {children}
        </div>

        {/* NUEVO: Pie de página fijo para los botones de acción. */}
        {footer && (
          <div className="flex-shrink-0 border-t p-4 bg-gray-50 rounded-b-lg">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};