import { useState, useMemo, FormEvent } from 'react';
import { Client, Sale } from '../types';
import { Icon } from './Icon';
import { Modal } from './Modal';

// --- SUB-COMPONENTE: FORMULARIO DE CLIENTE ---
interface ClientFormProps {
  onSave: (client: Omit<Client, 'id'> & { id?: string }) => void;
  formId: string;
  clientToEdit?: Client | null;
}

const ClientForm = ({ onSave, formId, clientToEdit }: ClientFormProps) => {
  const [name, setName] = useState(clientToEdit?.name || '');
  const [phone, setPhone] = useState(clientToEdit?.phone || '');
  const [address, setAddress] = useState(clientToEdit?.address || '');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onSave({ id: clientToEdit?.id, name, phone, address });
    }
  };

  return (
    <form id={formId} onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} required className="input-style" placeholder="Nombre completo del cliente"/>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
        <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="input-style" placeholder="Ej: 221 123-4567"/>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Dirección</label>
        <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} className="input-style" placeholder="Ej: Calle 123, Ciudad"/>
      </div>
       <style>{`.input-style { border: 1px solid #d1d5db; border-radius: 0.375rem; padding: 0.5rem 0.75rem; width: 100%; } .input-style:focus { outline: 2px solid #f59e0b; border-color: #f59e0b; }`}</style>
    </form>
  );
};

// --- COMPONENTE PRINCIPAL: LISTA DE CLIENTES ---
interface ClientListProps {
  clients: Client[];
  sales: Sale[];
  onAddClient: (clientData: Omit<Client, 'id'>) => void;
  onUpdateClient: (client: Client) => void;
  onDeleteClient: (clientId: string) => void;
}

export const ClientList = ({ clients, sales, onAddClient, onUpdateClient, onDeleteClient }: ClientListProps) => {
  const [isFormModalOpen, setFormModalOpen] = useState(false);
  const [clientToEdit, setClientToEdit] = useState<Client | null>(null);
  const [clientForHistory, setClientForHistory] = useState<Client | null>(null);
  const formId = "client-form";

  const handleOpenFormModal = (client: Client | null = null) => {
    setClientToEdit(client);
    setFormModalOpen(true);
  };

  const handleCloseFormModal = () => {
    setClientToEdit(null);
    setFormModalOpen(false);
  };

  const handleSaveClient = (clientData: Omit<Client, 'id'> & { id?: string }) => {
    if (clientData.id) {
      onUpdateClient(clientData as Client);
    } else {
      onAddClient(clientData);
    }
    handleCloseFormModal();
  };

  const clientSalesHistory = useMemo(() => {
      if (!clientForHistory) return [];
      return sales.filter(sale => sale.clientId === clientForHistory.id)
                  .sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [sales, clientForHistory]);

  const handleExportCSV = () => {
    if (clients.length === 0) {
        alert("No hay clientes para exportar.");
        return;
    }
    
    const headers = ['Nombre', 'Teléfono', 'Dirección'];
    const csvRows = [headers.join(',')];

    for (const client of clients) {
        const name = `"${client.name.replace(/"/g, '""')}"`;
        const phone = `"${client.phone.replace(/"/g, '""')}"`;
        const address = `"${client.address.replace(/"/g, '""')}"`;
        csvRows.push([name, phone, address].join(','));
    }

    const csvString = csvRows.join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `clientes_apicola_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-4 md:p-6 pb-24">
      <header className="flex flex-wrap justify-between items-center mb-6 gap-4">
        <h1 className="text-3xl font-bold text-gray-800 flex items-center">
          <Icon name="users" className="w-8 h-8 mr-3 text-amber-500" />
          Mis Clientes
        </h1>
        <div className="flex gap-2">
            <button onClick={handleExportCSV} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg flex items-center shadow-md">
                <Icon name="download" className="w-5 h-5 mr-2" />
                Exportar CSV
            </button>
            <button onClick={() => handleOpenFormModal()} className="bg-amber-500 hover:bg-amber-600 text-white font-bold py-2 px-4 rounded-lg flex items-center shadow-md">
                <Icon name="plus" className="w-5 h-5 mr-2" />
                Nuevo Cliente
            </button>
        </div>
      </header>

      {clients.length === 0 ? (
        <div className="text-center py-16 px-6 bg-white rounded-lg shadow-md">
          <Icon name="users" className="mx-auto w-16 h-16 text-gray-300 mb-4" />
          <h3 className="text-xl font-semibold text-gray-700">No tienes clientes registrados</h3>
          <p className="text-gray-500 mt-2">Añade clientes para llevar un mejor control de tus ventas.</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-600">
            <thead className="text-xs text-gray-700 uppercase bg-gray-100">
              <tr>
                <th scope="col" className="px-6 py-3">Nombre</th>
                <th scope="col" className="px-6 py-3">Contacto</th>
                <th scope="col" className="px-6 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {clients.map((client) => (
                <tr key={client.id} className="bg-white border-b hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-900">{client.name}</td>
                  <td className="px-6 py-4">
                      <div className="flex flex-col">
                          <span>{client.phone}</span>
                          <span className="text-xs text-gray-500">{client.address}</span>
                      </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => setClientForHistory(client)} className="p-1 text-green-600 hover:text-green-800" aria-label="Ver historial">
                        <Icon name="cash" className="w-5 h-5"/>
                    </button>
                    <button onClick={() => handleOpenFormModal(client)} className="p-1 text-blue-600 hover:text-blue-800" aria-label="Editar">
                        <Icon name="edit" className="w-5 h-5"/>
                    </button>
                    <button onClick={() => {if (confirm(`¿Seguro que quieres eliminar a "${client.name}"?`)) onDeleteClient(client.id)}} className="p-1 text-red-600 hover:text-red-800" aria-label="Eliminar">
                        <Icon name="trash" className="w-5 h-5"/>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {isFormModalOpen && (
        <Modal 
          isOpen={isFormModalOpen} 
          onClose={handleCloseFormModal} 
          title={clientToEdit ? 'Editar Cliente' : 'Añadir Nuevo Cliente'}
          footer={
            <div className="flex justify-end pt-4 gap-3">
              <button type="button" onClick={handleCloseFormModal} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">Cancelar</button>
              <button type="submit" form={formId} className="px-6 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-lg">Guardar Cliente</button>
            </div>
          }
        >
          <ClientForm onSave={handleSaveClient} formId={formId} clientToEdit={clientToEdit} />
        </Modal>
      )}

      {clientForHistory && (
          <Modal isOpen={!!clientForHistory} onClose={() => setClientForHistory(null)} title={`Historial de ${clientForHistory.name}`}>
              <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2">
                  {clientSalesHistory.length > 0 ? clientSalesHistory.map(sale => (
                      <div key={sale.id} className="bg-gray-50 p-3 rounded-md">
                          <div className="flex justify-between items-start">
                              <p className="font-semibold">{new Date(sale.timestamp).toLocaleDateString()}</p>
                              <p className="font-bold text-gray-800">${sale.totalAmount.toLocaleString('es-AR')}</p>
                          </div>
                          <ul className="text-xs list-disc list-inside text-gray-600 mt-1">
                              {sale.items.map(item => (
                                  <li key={item.productId}>{item.quantity}x {item.productName}</li>
                              ))}
                          </ul>
                      </div>
                  )) : (
                      <p className="text-center text-gray-500 py-4">Este cliente no tiene compras registradas.</p>
                  )}
              </div>
          </Modal>
      )}
    </div>
  );
};