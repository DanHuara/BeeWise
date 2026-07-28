import { useState } from 'react';
import { Apiary, Hive } from '../types';
import { Icon } from './Icon';
import { Modal } from './Modal';

// Props que el componente espera recibir.
interface HiveListProps {
  apiary: Apiary;
  hives: Hive[];
  onSelectHive: (hiveId: string) => void;
  onAddHive: (apiaryId: string, number: string, location: string, queenDate: string) => void;
  onBack: () => void;
}

// Componente para mostrar la lista de Colmenas de un Apiario específico.
export const HiveList = ({ apiary, hives, onSelectHive, onAddHive, onBack }: HiveListProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  // Estados para el formulario de nueva colmena.
  const [newNumber, setNewNumber] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [newQueenDate, setNewQueenDate] = useState(new Date().toISOString().split('T')[0]); // Fecha de hoy por defecto

  const handleAddHive = () => {
    if (newNumber.trim() && newQueenDate) {
      onAddHive(apiary.id, newNumber, newLocation, newQueenDate);
      setIsModalOpen(false);
      setNewNumber('');
      setNewLocation('');
      setNewQueenDate(new Date().toISOString().split('T')[0]);
    }
  };

  const isQueenOld = (installDate: string) => {
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
    return new Date(installDate) < oneYearAgo;
  };
  
  return (
    <div className="p-4 md:p-6 pb-20">
      <header className="mb-6">
        <button onClick={onBack} className="flex items-center text-amber-600 hover:text-amber-800 font-semibold mb-3">
          <Icon name="back" className="w-5 h-5 mr-2" />
          Volver a Apiarios
        </button>
        <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-gray-800 flex items-center">
              <Icon name="hive" className="w-8 h-8 mr-3 text-amber-500" />
              {apiary.name}
            </h1>
            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-amber-500 hover:bg-amber-600 text-white font-bold py-2 px-4 rounded-lg flex items-center transition-colors shadow-md"
            >
              <Icon name="plus" className="w-5 h-5 mr-2" />
              Nueva Colmena
            </button>
        </div>
        <p className="text-gray-500 mt-1">{apiary.location}</p>
      </header>
      
      {hives.length === 0 ? (
         <div className="text-center py-16 px-6 bg-white rounded-lg shadow-md">
            <Icon name="hive" className="mx-auto w-16 h-16 text-gray-300 mb-4" />
            <h3 className="text-xl font-semibold text-gray-700">Este apiario está vacío</h3>
            <p className="text-gray-500 mt-2">Añade tu primera colmena para empezar a registrar su actividad.</p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="mt-6 bg-amber-500 hover:bg-amber-600 text-white font-bold py-2 px-6 rounded-lg transition-colors"
            >
              Añadir Colmena
            </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {hives.map((hive) => (
            <div
              key={hive.id}
              className="bg-white rounded-lg shadow-lg overflow-hidden transform hover:-translate-y-1 transition-transform duration-300 cursor-pointer"
              onClick={() => onSelectHive(hive.id)}
            >
              <div className="p-5">
                <div className="flex justify-between items-center">
                  <h2 className="font-bold text-xl text-gray-800">{hive.number}</h2>
                  {isQueenOld(hive.queenInstallDate) && (
                    <span className="text-xs font-bold bg-red-100 text-red-800 px-2 py-1 rounded-full">REINA VIEJA</span>
                  )}
                </div>
                <p className="text-gray-600 text-sm mb-3">{hive.locationInApiary || 'Sin ubicación específica'}</p>
                <div className="flex items-center text-sm text-gray-500">
                  <Icon name="calendar" className="w-4 h-4 mr-2" />
                  Reina instalada: {new Date(hive.queenInstallDate).toLocaleDateString()}
                </div>
              </div>
               <div className="bg-amber-100 px-5 py-2 text-xs text-amber-800 font-semibold flex justify-between items-center">
                <span>Ver Detalles</span>
                <Icon name="chevron-right" className="w-4 h-4" />
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Añadir Nueva Colmena"
        footer={
          <div className="flex justify-end">
            <button
              onClick={handleAddHive}
              className="bg-amber-500 hover:bg-amber-600 text-white font-bold py-2 px-6 rounded-lg"
            >
              Guardar Colmena
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Número / Identificador</label>
            <input
              type="text" value={newNumber} onChange={(e) => setNewNumber(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-amber-500 focus:border-amber-500"
              placeholder="Ej: C-01, La del fondo"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Ubicación en el Apiario (Opcional)</label>
            <input
              type="text" value={newLocation} onChange={(e) => setNewLocation(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-amber-500 focus:border-amber-500"
              placeholder="Ej: Fila 2, Posición 3"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de Instalación de la Reina</label>
            <input
              type="date" value={newQueenDate} onChange={(e) => setNewQueenDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-amber-500 focus:border-amber-500"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};