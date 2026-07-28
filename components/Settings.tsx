import { useRef, ChangeEvent } from 'react';
import { BackupData } from '../types';
import { Icon } from './Icon';

// --- Comentarios para aprendizaje ---
// Este componente maneja la exportación e importación de datos.
// Es una función crítica para la seguridad y portabilidad de la información del usuario.

// `interface SettingsProps`: Define qué datos (props) necesita este componente.
// - `data`: Un objeto que contiene TODOS los arrays de datos de la aplicación.
// - `onImport`: Una función que se llamará cuando el usuario confirme la importación.
// - `showToast`: Una función para mostrar notificaciones.
interface SettingsProps {
  data: BackupData;
  onImport: (backupData: BackupData) => void;
  showToast: (message: string) => void;
}

export const Settings = ({ data, onImport, showToast }: SettingsProps) => {
  // `useRef` es un hook de React que crea una referencia a un elemento del DOM.
  // Aquí lo usamos para poder "hacer clic" en un input de tipo 'file' que mantenemos oculto
  // por razones de estilo. Le damos nuestro propio botón bonito en su lugar.
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- Lógica de Exportación ---
  const handleExport = () => {
    // 1. Convertimos el objeto de datos completo a un string en formato JSON.
    //    `null, 2` es para "pretty-print", es decir, formatear el JSON con indentación
    //    para que sea fácilmente legible por un humano si se abre el archivo.
    const jsonString = JSON.stringify(data, null, 2);
    
    // 2. Creamos un 'Blob', que es un objeto similar a un archivo con datos brutos.
    //    Le especificamos el tipo MIME 'application/json' para que el sistema sepa qué es.
    const blob = new Blob([jsonString], { type: 'application/json' });

    // 3. Creamos una URL temporal para este Blob.
    const url = URL.createObjectURL(blob);

    // 4. Creamos un elemento de enlace `<a>` invisible.
    const link = document.createElement('a');
    link.href = url;
    // `download` le dice al navegador que descargue el archivo en lugar de navegar a la URL.
    link.download = `beewise_backup_${new Date().toISOString().split('T')[0]}.json`;

    // 5. Añadimos el enlace al documento, hacemos clic en él y lo eliminamos.
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // 6. Liberamos la memoria usada por la URL del objeto.
    URL.revokeObjectURL(url);
    
    // 7. NUEVO: Mostramos el informe de resumen al usuario.
    const summary = [
        `Apiarios: ${data.apiaries.length}`,
        `Colmenas: ${data.hives.length}`,
        `Productos: ${data.products.length}`,
        `Clientes: ${data.clients.length}`,
        `Ventas: ${data.sales.length}`,
        `Gastos: ${data.expenses.length}`,
    ].join(', ');

    showToast(`Exportación completa: ${summary}`);
  };

  // --- Lógica de Importación ---
  const handleImportClick = () => {
    // Cuando el usuario hace clic en nuestro botón de "Importar", nosotros
    // activamos el clic en el input de archivo real, que está oculto.
    fileInputRef.current?.click();
  };

  // Esta función se ejecuta cuando el usuario selecciona un archivo en la ventana del sistema.
  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return; // Si el usuario cancela, no hacemos nada.

    // `FileReader` es una API del navegador para leer el contenido de archivos.
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const parsedData = JSON.parse(text) as BackupData;
        
        // --- Validación Crucial ---
        // Antes de hacer nada, validamos que el archivo JSON tenga la estructura que esperamos.
        // Esto previene errores si el usuario selecciona un archivo incorrecto.
        if (
          !Array.isArray(parsedData.apiaries) ||
          !Array.isArray(parsedData.hives) ||
          !Array.isArray(parsedData.notes) ||
          !Array.isArray(parsedData.products) ||
          !Array.isArray(parsedData.sales) ||
          !Array.isArray(parsedData.clients) ||
          !Array.isArray(parsedData.expenses)
        ) {
          throw new Error("El archivo de respaldo es inválido o está corrupto.");
        }
        
        // --- Confirmación del Usuario ---
        // `window.confirm` muestra un diálogo de alerta nativo del navegador.
        // Es una acción destructiva, por lo que la confirmación es obligatoria.
        const confirmation = window.confirm(
          "¡ADVERTENCIA!\n\nEstás a punto de reemplazar TODOS los datos actuales con los del archivo de respaldo.\n\nEsta acción no se puede deshacer.\n\n¿Estás seguro de que quieres continuar?"
        );
        
        if (confirmation) {
          // Si el usuario confirma, llamamos a la función `onImport` que nos pasó el componente App.
          // App.tsx se encargará de la lógica robusta de importación y de mostrar el resumen.
          onImport(parsedData);
        }

      } catch (error) {
        console.error("Error al importar el archivo:", error);
        alert("No se pudo importar el archivo. Asegúrate de que es un archivo de respaldo válido y no está dañado.");
      } finally {
        // Reseteamos el valor del input para que el evento `onChange` se dispare de nuevo
        // si el usuario intenta subir el mismo archivo otra vez.
        if(fileInputRef.current) {
            fileInputRef.current.value = '';
        }
      }
    };
    // Leemos el contenido del archivo como texto.
    reader.readAsText(file);
  };

  return (
    <div className="p-4 md:p-6 pb-24">
      <header className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800 flex items-center">
          <Icon name="settings" className="w-8 h-8 mr-3 text-amber-500" />
          Ajustes y Datos
        </h1>
      </header>

      <div className="bg-white p-6 rounded-lg shadow-md space-y-6">
        <div>
          <h2 className="text-xl font-bold text-gray-700">Exportar Datos</h2>
          <p className="text-gray-600 mt-1 mb-4">Crea una copia de seguridad de todos tus datos (apiarios, colmenas, productos, etc.) en un solo archivo. Guarda este archivo en un lugar seguro.</p>
          <button onClick={handleExport} className="w-full md:w-auto bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg flex items-center justify-center shadow-md transition-colors">
            <Icon name="download" className="w-5 h-5 mr-2" />
            Exportar Todos los Datos
          </button>
        </div>

        <div className="border-t pt-6">
          <h2 className="text-xl font-bold text-gray-700">Importar Datos</h2>
          <p className="text-gray-600 mt-1 mb-4">Restaura tus datos desde un archivo de respaldo. <strong className="text-red-600">Esto reemplazará todos los datos actuales de la aplicación.</strong></p>
          <button onClick={handleImportClick} className="w-full md:w-auto bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg flex items-center justify-center shadow-md transition-colors">
            <Icon name="upload" className="w-5 h-5 mr-2" />
            Importar desde Archivo
          </button>
          {/* El input de archivo real. `hidden` lo oculta de la vista. */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="application/json"
            className="hidden"
          />
        </div>
      </div>
    </div>
  );
};