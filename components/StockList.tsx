import { useState, useMemo } from 'react';
import { StockItem, StockHolding, StockMovement, StockCategory, UnitOfMeasure } from '../types';
import { Icon } from './Icon';
import { Modal } from './Modal';

// --- SUB-COMPONENTE: FORMULARIO PARA AÑADIR/EDITAR ÍTEM DE STOCK ---
interface StockItemFormProps {
    onSave: (item: Omit<StockItem, 'id'> & { id?: string }) => void;
    formId: string;
    itemToEdit?: StockItem | null;
}

const StockItemForm = ({ onSave, formId, itemToEdit }: StockItemFormProps) => {
    const [name, setName] = useState(itemToEdit?.name || '');
    const [category, setCategory] = useState<StockCategory>(itemToEdit?.category || StockCategory.FinishedProduct);
    const [unitOfMeasure, setUnitOfMeasure] = useState<UnitOfMeasure>(itemToEdit?.unitOfMeasure || 'unidades');
    const [minStockLevel, setMinStockLevel] = useState(itemToEdit?.minStockLevel || 0);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (name.trim()) {
            onSave({ id: itemToEdit?.id, name, category, unitOfMeasure, minStockLevel });
        }
    };

    return (
        <form id={formId} onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre del Ítem</label>
                <input type="text" value={name} onChange={e => setName(e.target.value)} required className="input-style" placeholder="Ej: Miel 500g, Alza Estándar" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Categoría</label>
                    <select value={category} onChange={e => setCategory(e.target.value as StockCategory)} className="input-style">
                        <option value={StockCategory.FinishedProduct}>Producto Terminado</option>
                        <option value={StockCategory.Packaging}>Insumo de Envasado</option>
                        <option value={StockCategory.ApiaryMaterial}>Material Apícola</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Unidad de Medida</label>
                    <select value={unitOfMeasure} onChange={e => setUnitOfMeasure(e.target.value as UnitOfMeasure)} className="input-style">
                        <option value="unidades">Unidades</option>
                        <option value="kg">Kilogramos (kg)</option>
                    </select>
                </div>
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nivel Mínimo de Stock</label>
                <input type="number" value={minStockLevel} onChange={e => setMinStockLevel(Number(e.target.value))} required className="input-style" />
                 <p className="text-xs text-gray-500 mt-1">El sistema te alertará si el stock baja de este nivel.</p>
            </div>
            <style>{`.input-style { border: 1px solid #d1d5db; border-radius: 0.375rem; padding: 0.5rem 0.75rem; width: 100%; } .input-style:focus { outline: 2px solid #f59e0b; border-color: #f59e0b; }`}</style>
        </form>
    );
};

// --- SUB-COMPONENTE: MODAL PARA AJUSTAR STOCK ---
interface AdjustStockModalProps {
    item: StockItem;
    holdings: StockHolding[];
    onClose: () => void;
    onAddMovement: (data: { stockItemId: string, type: 'INGRESO' | 'EGRESO', quantity: number, location: string, reason: string }) => void;
}
const AdjustStockModal = ({ item, holdings, onClose, onAddMovement }: AdjustStockModalProps) => {
    const [type, setType] = useState<'INGRESO' | 'EGRESO'>('INGRESO');
    const [quantity, setQuantity] = useState(1);
    const [location, setLocation] = useState('');
    const [reason, setReason] = useState('Compra');
    
    const knownLocations = useMemo(() => [...new Set(holdings.map(h => h.location))], [holdings]);
    const reasonOptions = ['Compra', 'Producción', 'Ajuste Manual', 'Uso Interno', 'Rotura'];
    
    const handleSubmit = () => {
        if(quantity > 0 && location.trim() && reason.trim()) {
            onAddMovement({stockItemId: item.id, type, quantity, location, reason});
            onClose();
        } else {
            alert("Por favor, completa todos los campos.");
        }
    };
    
    return (
        <Modal isOpen={true} onClose={onClose} title={`Ajustar Stock: ${item.name}`}
            footer={
                <div className="flex justify-end gap-3">
                    <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">Cancelar</button>
                    <button onClick={handleSubmit} className="px-6 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-lg">Confirmar Ajuste</button>
                </div>
            }
        >
            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-2 p-1 bg-gray-200 rounded-lg">
                    <button onClick={() => setType('INGRESO')} className={`px-4 py-2 rounded-md font-semibold ${type === 'INGRESO' ? 'bg-green-500 text-white' : ''}`}>Ingreso</button>
                    <button onClick={() => setType('EGRESO')} className={`px-4 py-2 rounded-md font-semibold ${type === 'EGRESO' ? 'bg-red-500 text-white' : ''}`}>Egreso</button>
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Ubicación</label>
                    <input type="text" list="locations" value={location} onChange={e => setLocation(e.target.value)} required className="input-style" placeholder="Ej: Depósito, Apiario 1"/>
                    <datalist id="locations">
                        {knownLocations.map(loc => <option key={loc} value={loc} />)}
                    </datalist>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Cantidad</label>
                        <input type="number" min="1" value={quantity} onChange={e => setQuantity(Number(e.target.value))} required className="input-style"/>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Motivo</label>
                        <select value={reason} onChange={e => setReason(e.target.value)} className="input-style">
                            {reasonOptions.map(r => <option key={r} value={r}>{r}</option>)}
                        </select>
                    </div>
                </div>
                <div className="pt-4 border-t">
                    <h4 className="font-semibold text-gray-700 mb-2">Stock Actual por Ubicación:</h4>
                     {holdings.length > 0 ? (
                        <ul className="space-y-1 text-sm">
                            {holdings.map(h => (
                                <li key={h.id} className="flex justify-between">
                                    <span>{h.location}:</span>
                                    <span className="font-bold">{h.quantity} {item.unitOfMeasure}</span>
                                </li>
                            ))}
                        </ul>
                    ) : <p className="text-sm text-gray-500 text-center">Sin stock registrado.</p>}
                </div>
            </div>
        </Modal>
    );
};

// --- SUB-COMPONENTE: MODAL HISTORIAL DE STOCK ---
interface StockHistoryModalProps {
  item: StockItem;
  movements: StockMovement[];
  holdings: StockHolding[];
  onClose: () => void;
}

const StockHistoryModal = ({ item, movements, holdings, onClose }: StockHistoryModalProps) => {
    const itemHoldingIds = new Set(holdings.filter(h => h.stockItemId === item.id).map(h => h.id));
    const history = movements
        .filter(m => itemHoldingIds.has(m.stockHoldingId))
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    const getLocationForMovement = (movement: StockMovement) => {
        const holding = holdings.find(h => h.id === movement.stockHoldingId);
        return holding ? holding.location : 'Ubicación Desconocida';
    };

    return (
        <Modal isOpen={true} onClose={onClose} title={`Historial: ${item.name}`}>
            <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2">
                {history.length > 0 ? history.map(mov => (
                    <div key={mov.id} className="bg-gray-50 p-3 rounded-md border-l-4" style={{borderColor: mov.type === 'INGRESO' ? '#22c55e' : '#ef4444'}}>
                        <div className="flex justify-between items-center">
                            <p className="font-semibold">{mov.reason}</p>
                            <p className={`font-bold ${mov.type === 'INGRESO' ? 'text-green-600' : 'text-red-600'}`}>
                                {mov.type === 'INGRESO' ? '+' : '-'} {mov.quantity}
                            </p>
                        </div>
                        <p className="text-sm text-gray-500">{getLocationForMovement(mov)}</p>
                        <p className="text-xs text-gray-400 mt-1">{new Date(mov.timestamp).toLocaleString()}</p>
                    </div>
                )) : (
                    <p className="text-center text-gray-500 py-4">No hay movimientos para este ítem.</p>
                )}
            </div>
        </Modal>
    );
};

// --- COMPONENTE PRINCIPAL: MÓDULO DE STOCK ---
interface StockListProps {
    stockItems: StockItem[];
    stockHoldings: StockHolding[];
    stockMovements: StockMovement[];
    onAddStockItem: (itemData: Omit<StockItem, 'id'>) => void;
    onUpdateStockItem: (item: StockItem) => void;
    onAddStockMovement: (data: { stockItemId: string, type: 'INGRESO' | 'EGRESO', quantity: number, location: string, reason: string }) => void;
}

export const StockList = ({ stockItems, stockHoldings, stockMovements, onAddStockItem, onUpdateStockItem, onAddStockMovement }: StockListProps) => {
    const [activeTab, setActiveTab] = useState<StockCategory>(StockCategory.FinishedProduct);
    const [isItemModalOpen, setItemModalOpen] = useState(false);
    const [itemToEdit, setItemToEdit] = useState<StockItem | null>(null);
    const [itemToAdjust, setItemToAdjust] = useState<StockItem | null>(null);
    const [itemForHistory, setItemForHistory] = useState<StockItem | null>(null);
    const itemFormId = "stock-item-form";
    
    const handleSaveItem = (itemData: Omit<StockItem, 'id'> & { id?: string }) => {
        if (itemData.id) {
            onUpdateStockItem(itemData as StockItem);
        } else {
            onAddStockItem(itemData);
        }
        setItemModalOpen(false);
        setItemToEdit(null);
    };

    const tabs = [
        { key: StockCategory.FinishedProduct, label: 'Productos Terminados' },
        { key: StockCategory.Packaging, label: 'Insumos Envasado' },
        { key: StockCategory.ApiaryMaterial, label: 'Material Apícola' },
    ];
    
    const filteredItems = useMemo(() => stockItems.filter(item => item.category === activeTab), [stockItems, activeTab]);

    const calculateTotalStock = (itemId: string) => {
        return stockHoldings.filter(h => h.stockItemId === itemId).reduce((sum, h) => sum + h.quantity, 0);
    };

    return (
        <div className="p-4 md:p-6 pb-24">
            <header className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800 flex items-center">
                    <Icon name="boxes" className="w-8 h-8 mr-3 text-amber-500" />
                    Control de Stock
                </h1>
                <button onClick={() => { setItemToEdit(null); setItemModalOpen(true); }} className="bg-amber-500 hover:bg-amber-600 text-white font-bold py-2 px-4 rounded-lg flex items-center shadow-md">
                    <Icon name="plus" className="w-5 h-5 mr-2" />
                    Nuevo Ítem
                </button>
            </header>

            <div className="mb-6 border-b border-gray-200">
                <nav className="-mb-px flex space-x-6 overflow-x-auto">
                    {tabs.map(tab => (
                        <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                            className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === tab.key ? 'border-amber-500 text-amber-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}>
                            {tab.label}
                        </button>
                    ))}
                </nav>
            </div>

            <div className="space-y-4">
                {filteredItems.length === 0 ? (
                    <div className="text-center py-16 px-6 bg-white rounded-lg shadow-md">
                        <Icon name="boxes" className="mx-auto w-16 h-16 text-gray-300 mb-4" />
                        <h3 className="text-xl font-semibold text-gray-700">No hay ítems en esta categoría</h3>
                    </div>
                ) : (
                    filteredItems.map(item => {
                        const totalStock = calculateTotalStock(item.id);
                        const isLowStock = totalStock <= item.minStockLevel && item.minStockLevel > 0;
                        return (
                            <div key={item.id} className="bg-white p-4 rounded-lg shadow-md flex justify-between items-center">
                                <div>
                                    <p className="font-bold text-lg text-gray-800">{item.name}</p>
                                    <p className={`font-extrabold text-xl ${isLowStock ? 'text-red-600' : 'text-gray-900'}`}>{totalStock.toLocaleString('es-AR')} <span className="text-sm font-normal text-gray-500">{item.unitOfMeasure}</span></p>
                                    {isLowStock && <p className="text-xs font-bold text-red-600">STOCK BAJO</p>}
                                </div>
                                <div className="flex items-center gap-1 sm:gap-2">
                                    <button onClick={() => setItemForHistory(item)} className="p-2 text-gray-500 hover:text-gray-800" title="Ver Historial"><Icon name="receipt" className="w-5 h-5"/></button>
                                    <button onClick={() => setItemToAdjust(item)} className="bg-blue-100 text-blue-700 font-semibold px-3 py-1 rounded-md text-sm hover:bg-blue-200">Ajustar</button>
                                    <button onClick={() => { setItemToEdit(item); setItemModalOpen(true); }} className="p-2 text-gray-500 hover:text-gray-800" title="Editar Ítem"><Icon name="edit" className="w-5 h-5"/></button>
                                </div>
                            </div>
                        )
                    })
                )}
            </div>

            {isItemModalOpen && (
                <Modal 
                    isOpen={isItemModalOpen} 
                    onClose={() => setItemModalOpen(false)} 
                    title={itemToEdit ? 'Editar Ítem de Stock' : 'Añadir Nuevo Ítem al Catálogo'}
                    footer={
                        <div className="flex justify-end gap-3">
                            <button type="button" onClick={() => setItemModalOpen(false)} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">Cancelar</button>
                            <button type="submit" form={itemFormId} className="px-6 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-lg">Guardar Ítem</button>
                        </div>
                    }
                >
                   <StockItemForm onSave={handleSaveItem} formId={itemFormId} itemToEdit={itemToEdit} />
                </Modal>
            )}

            {itemToAdjust && (
                <AdjustStockModal 
                    item={itemToAdjust}
                    holdings={stockHoldings.filter(h => h.stockItemId === itemToAdjust.id)}
                    onClose={() => setItemToAdjust(null)}
                    onAddMovement={onAddStockMovement}
                />
            )}
            
            {itemForHistory && (
                <StockHistoryModal
                    item={itemForHistory}
                    movements={stockMovements}
                    holdings={stockHoldings}
                    onClose={() => setItemForHistory(null)}
                />
            )}
        </div>
    );
};