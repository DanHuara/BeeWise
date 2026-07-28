import { useState } from 'react';
import { Apiary } from '../types';
import { Icon } from './Icon';
import { Modal } from './Modal';

// Props que este componente espera recibir.
interface ApiaryListProps {
  apiaries: Apiary[];
  onSelectApiary: (apiaryId: string) => void;
  onAddApiary: (name: string, location: string) => void;
}

// Componente para mostrar la lista de Apiarios.
// Es como una "pantalla" o "vista" en la aplicación.
export const ApiaryList = ({ apiaries, onSelectApiary, onAddApiary }: ApiaryListProps) => {
  // Estado para controlar la visibilidad de la modal de "Añadir Apiario".
  const [isModalOpen, setIsModalOpen] = useState(false);
  // Estados para los campos del formulario dentro de la modal.
  const [newName, setNewName] = useState('');
  const [newLocation, setNewLocation] = useState('');

  // Función que se ejecuta al enviar el formulario de la modal.
  const handleAddApiary = () => {
    if (newName.trim() && newLocation.trim()) {
      onAddApiary(newName, newLocation);
      // Cerramos la modal y reseteamos los campos.
      setIsModalOpen(false);
      setNewName('');
      setNewLocation('');
    }
  };

  return (
    <div className="p-4 md:p-6 pb-20">
      <header className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800 flex items-center">
          <Icon name="apiary" className="w-8 h-8 mr-3 text-amber-500" />
          Mis Apiarios
        </h1>
        {/* Botón grande y accesible para añadir un nuevo apiario */}
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-amber-500 hover:bg-amber-600 text-white font-bold py-2 px-4 rounded-lg flex items-center transition-colors shadow-md"
        >
          <Icon name="plus" className="w-5 h-5 mr-2" />
          Nuevo Apiario
        </button>
      </header>

      {/* Si no hay apiarios, mostramos un mensaje amigable. */}
      {apiaries.length === 0 ? (
        <div className="text-center py-16 px-6 bg-white rounded-lg shadow-md">
            <Icon name="bee" className="mx-auto w-16 h-16 text-gray-300 mb-4" />
            <h3 className="text-xl font-semibold text-gray-700">No tienes apiarios todavía</h3>
            <p className="text-gray-500 mt-2">¡Comienza añadiendo tu primer apiario para organizar tus colmenas!</p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="mt-6 bg-amber-500 hover:bg-amber-600 text-white font-bold py-2 px-6 rounded-lg transition-colors"
            >
              Crear mi primer Apiario
            </button>
        </div>
      ) : (
        // Si hay apiarios, los mostramos en una grilla.
        // `grid-cols-1 md:grid-cols-2 lg:grid-cols-3` hace que sea responsivo:
        // 1 columna en móviles, 2 en tablets, 3 en pantallas grandes.
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {apiaries.map((apiary) => (
            <div
              key={apiary.id}
              className="bg-white rounded-lg shadow-lg overflow-hidden transform hover:-translate-y-1 transition-transform duration-300 cursor-pointer"
              onClick={() => onSelectApiary(apiary.id)}
            >
              <div className="p-5">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="font-bold text-xl text-gray-800 mb-1">{apiary.name}</h2>
                    <p className="text-gray-600 text-sm">{apiary.location}</p>
                  </div>
                  <Icon name="chevron-right" className="w-6 h-6 text-gray-400" />
                </div>
              </div>
              <div className="bg-amber-100 px-5 py-2 text-xs text-amber-800 font-semibold">
                Ver Colmenas
              </div>
            </div>
          ))}
        </div>
      )}

      {/* La Modal para añadir un nuevo apiario. */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Añadir Nuevo Apiario"
        footer={
          <div className="flex justify-end">
            <button
              onClick={handleAddApiary}
              className="bg-amber-500 hover:bg-amber-600 text-white font-bold py-2 px-6 rounded-lg transition-colors"
            >
              Guardar Apiario
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre del Apiario</label>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500"
              placeholder="Ej: Campo de Lavanda"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Ubicación</label>
            <input
              type="text"
              value={newLocation}
              onChange={(e) => setNewLocation(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500"
              placeholder="Ej: Ruta 2, Km 150"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};