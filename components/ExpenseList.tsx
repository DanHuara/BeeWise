import { useState, useMemo, FormEvent } from 'react';
import { Expense, ExpenseType, TripExpense, SupplyExpense } from '../types';
import { Icon } from './Icon';
import { Modal } from './Modal';

// --- SUB-COMPONENTE: FORMULARIO DE GASTOS ---
// Este formulario es dinámico: cambia según el tipo de gasto seleccionado.
interface ExpenseFormProps {
    onSave: (expenseData: Omit<Expense, 'id'>) => void;
    formId: string;
    expenseToEdit?: Expense | null;
}

const ExpenseForm = ({ onSave, formId, expenseToEdit }: ExpenseFormProps) => {
    // Estado para saber qué tipo de formulario mostrar: 'trip' o 'supply'.
    const [formType, setFormType] = useState<ExpenseType | ''>(expenseToEdit?.type || '');

    // Estados para los campos comunes y específicos de cada tipo de gasto.
    const [date, setDate] = useState(expenseToEdit?.date || new Date().toISOString().split('T')[0]);
    
    // Estados para Viaje (Trip)
    const [kilometers, setKilometers] = useState(expenseToEdit?.type === ExpenseType.Trip ? expenseToEdit.kilometers : 0);
    const [startTime, setStartTime] = useState(expenseToEdit?.type === ExpenseType.Trip ? expenseToEdit.startTime : '08:00');
    const [endTime, setEndTime] = useState(expenseToEdit?.type === ExpenseType.Trip ? expenseToEdit.endTime : '17:00');
    const [withHelper, setWithHelper] = useState(expenseToEdit?.type === ExpenseType.Trip ? expenseToEdit.withHelper : false);
    const [tripCost, setTripCost] = useState(expenseToEdit?.type === ExpenseType.Trip ? expenseToEdit.cost : 0);
    
    // Estados para Insumo (Supply)
    const [description, setDescription] = useState(expenseToEdit?.type === ExpenseType.Supply ? expenseToEdit.description : '');
    const [capacity, setCapacity] = useState(expenseToEdit?.type === ExpenseType.Supply ? expenseToEdit.capacity : '');
    const [quantity, setQuantity] = useState(expenseToEdit?.type === ExpenseType.Supply ? expenseToEdit.quantity : 1);
    const [unitCost, setUnitCost] = useState(expenseToEdit?.type === ExpenseType.Supply ? expenseToEdit.unitCost : 0);
    const [logisticsCost, setLogisticsCost] = useState(expenseToEdit?.type === ExpenseType.Supply ? expenseToEdit.logisticsCost : 0);

    // Función que se ejecuta al enviar el formulario.
    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        
        if (formType === ExpenseType.Trip) {
            const newTripExpense: Omit<TripExpense, 'id'> = {
                type: ExpenseType.Trip,
                date,
                kilometers,
                startTime,
                endTime,
                withHelper,
                cost: Math.round(tripCost),
            };
            onSave(newTripExpense);
        } else if (formType === ExpenseType.Supply) {
            const roundedUnitCost = Math.round(unitCost);
            const roundedLogisticsCost = Math.round(logisticsCost);
            const totalCost = (quantity * roundedUnitCost) + roundedLogisticsCost;
            const newSupplyExpense: Omit<SupplyExpense, 'id'> = {
                type: ExpenseType.Supply,
                date,
                description,
                capacity,
                quantity,
                unitCost: roundedUnitCost,
                logisticsCost: roundedLogisticsCost,
                totalCost,
            };
            onSave(newSupplyExpense);
        } else {
            return; // No se ha seleccionado un tipo de gasto.
        }
    };

    // Renderizado del formulario.
    return (
        <form id={formId} onSubmit={handleSubmit} className="space-y-4">
            {/* Si no estamos editando, mostramos la selección de tipo de gasto. */}
            {!expenseToEdit && (
                <div className="p-4 border rounded-lg bg-gray-50 text-center">
                    <h3 className="font-semibold text-lg text-gray-800 mb-2">¿Qué tipo de gasto quieres registrar?</h3>
                    <div className="flex justify-center gap-4">
                        <button type="button" onClick={() => setFormType(ExpenseType.Trip)} className={`px-4 py-2 rounded-lg font-semibold ${formType === ExpenseType.Trip ? 'bg-amber-500 text-white' : 'bg-gray-200'}`}>Viaje</button>
                        <button type="button" onClick={() => setFormType(ExpenseType.Supply)} className={`px-4 py-2 rounded-lg font-semibold ${formType === ExpenseType.Supply ? 'bg-amber-500 text-white' : 'bg-gray-200'}`}>Insumo</button>
                    </div>
                </div>
            )}
            
            {/* Mostramos el resto del formulario solo si se ha seleccionado un tipo */}
            {formType && (
                <>
                    {/* Campos comunes a ambos tipos */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Fecha del Gasto</label>
                        <input type="date" value={date} onChange={e => setDate(e.target.value)} required className="input-style"/>
                    </div>
                    
                    {/* Campos específicos para Viaje */}
                    {formType === ExpenseType.Trip && (
                        <div className="space-y-4 p-4 border-l-4 border-blue-500 bg-blue-50 rounded-r-lg">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Km Recorridos</label>
                                    <input type="number" value={kilometers} onChange={e => setKilometers(Number(e.target.value))} required className="input-style"/>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Costo del Viaje ($)</label>
                                    <input type="number" step="1" value={tripCost} onChange={e => setTripCost(Number(e.target.value))} required className="input-style" placeholder="Ej: Combustible"/>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Hora Inicio</label>
                                    <input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} required className="input-style"/>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Hora Fin</label>
                                    <input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} required className="input-style"/>
                                </div>
                            </div>
                            <div className="flex items-center">
                                <input type="checkbox" id="withHelper" checked={withHelper} onChange={e => setWithHelper(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-amber-600 focus:ring-amber-500"/>
                                <label htmlFor="withHelper" className="ml-2 text-sm text-gray-700">Fue con ayudante</label>
                            </div>
                        </div>
                    )}

                    {/* Campos específicos para Insumo */}
                    {formType === ExpenseType.Supply && (
                         <div className="space-y-4 p-4 border-l-4 border-green-500 bg-green-50 rounded-r-lg">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Descripción del Insumo</label>
                                <input type="text" value={description} onChange={e => setDescription(e.target.value)} required className="input-style" placeholder="Ej: Frascos de vidrio, Tapas, etc."/>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Capacidad (Opcional)</label>
                                    <input type="text" value={capacity} onChange={e => setCapacity(e.target.value)} className="input-style" placeholder="Ej: 500g, 1Kg"/>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Cantidad</label>
                                    <input type="number" min="1" value={quantity} onChange={e => setQuantity(Number(e.target.value))} required className="input-style"/>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Costo Unitario ($)</label>
                                    <input type="number" step="1" value={unitCost} onChange={e => setUnitCost(Number(e.target.value))} required className="input-style"/>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Costo Logística ($)</label>
                                    <input type="number" step="1" value={logisticsCost} onChange={e => setLogisticsCost(Number(e.target.value))} className="input-style"/>
                                </div>
                            </div>
                         </div>
                    )}
                </>
            )}
             <style>{`.input-style { border: 1px solid #d1d5db; border-radius: 0.375rem; padding: 0.5rem 0.75rem; width: 100%; } .input-style:focus { outline: 2px solid #f59e0b; border-color: #f59e0b; }`}</style>
        </form>
    );
};


// --- COMPONENTE PRINCIPAL: LISTA DE GASTOS ---
interface ExpenseListProps {
  expenses: Expense[];
  onAddExpense: (expenseData: Omit<Expense, 'id'>) => void;
  onUpdateExpense: (expense: Expense) => void;
  onDeleteExpense: (expenseId: string) => void;
}

export const ExpenseList = ({ expenses, onAddExpense, onUpdateExpense, onDeleteExpense }: ExpenseListProps) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [expenseToEdit, setExpenseToEdit] = useState<Expense | null>(null);
    const [filterType, setFilterType] = useState<'all' | ExpenseType>('all');
    const [filterDate, setFilterDate] = useState(''); // Formato YYYY-MM
    const formId = "expense-form";
    
    // Función para manejar el guardado (sea nuevo o editado).
    const handleSaveExpense = (expenseData: Omit<Expense, 'id'>) => {
        if (expenseToEdit) {
            let updatedExpense: Expense;
            if (expenseData.type === ExpenseType.Trip) {
                updatedExpense = { id: expenseToEdit.id, ...(expenseData as Omit<TripExpense, 'id'>) };
            } else {
                updatedExpense = { id: expenseToEdit.id, ...(expenseData as Omit<SupplyExpense, 'id'>) };
            }
            onUpdateExpense(updatedExpense);
        } else {
            onAddExpense(expenseData);
        }
        handleCloseModal();
    };

    const handleOpenModal = (expense: Expense | null = null) => {
        setExpenseToEdit(expense);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setExpenseToEdit(null);
        setIsModalOpen(false);
    };

    const handleDelete = (expense: Expense) => {
        const expenseName = expense.type === ExpenseType.Trip ? `el viaje del ${new Date(expense.date).toLocaleDateString()}` : `el insumo "${expense.description}"`;
        if (confirm(`¿Seguro que quieres eliminar ${expenseName}?`)) {
            onDeleteExpense(expense.id);
        }
    };

    // Lógica de filtrado de los gastos.
    const filteredExpenses = useMemo(() => {
        return expenses
            .filter(expense => {
                if (filterType !== 'all' && expense.type !== filterType) return false;
                if (filterDate && !expense.date.startsWith(filterDate)) return false;
                return true;
            })
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [expenses, filterType, filterDate]);

    return (
        <div className="p-4 md:p-6 pb-24">
            <header className="flex flex-wrap justify-between items-center mb-6 gap-4">
                <h1 className="text-3xl font-bold text-gray-800 flex items-center">
                    <Icon name="truck" className="w-8 h-8 mr-3 text-amber-500" />
                    Gastos y Logística
                </h1>
                <button onClick={() => handleOpenModal()} className="bg-amber-500 hover:bg-amber-600 text-white font-bold py-2 px-4 rounded-lg flex items-center shadow-md">
                    <Icon name="plus" className="w-5 h-5 mr-2" />
                    Nuevo Gasto
                </button>
            </header>

            {/* Controles de filtrado */}
            <div className="flex flex-col md:flex-row gap-4 mb-6 p-4 bg-white rounded-lg shadow-sm">
                <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Filtrar por tipo</label>
                    <select value={filterType} onChange={e => setFilterType(e.target.value as any)} className="w-full input-style">
                        <option value="all">Todos</option>
                        <option value={ExpenseType.Trip}>Viajes</option>
                        <option value={ExpenseType.Supply}>Insumos</option>
                    </select>
                </div>
                <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Filtrar por mes</label>
                    <input type="month" value={filterDate} onChange={e => setFilterDate(e.target.value)} className="w-full input-style"/>
                </div>
            </div>

            <div className="space-y-4">
                {filteredExpenses.length === 0 ? (
                    <div className="text-center py-16 px-6 bg-white rounded-lg shadow-md">
                        <Icon name="truck" className="mx-auto w-16 h-16 text-gray-300 mb-4" />
                        <h3 className="text-xl font-semibold text-gray-700">No hay gastos registrados</h3>
                        <p className="text-gray-500 mt-2">Usa los filtros o registra tu primer gasto.</p>
                    </div>
                ) : (
                    filteredExpenses.map(expense => (
                        <div key={expense.id} className={`p-4 rounded-lg shadow-md border-l-4 ${expense.type === ExpenseType.Trip ? 'bg-blue-50 border-blue-500' : 'bg-green-50 border-green-500'}`}>
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="font-bold text-lg text-gray-800">{expense.type === ExpenseType.Trip ? 'Viaje' : expense.description}</p>
                                    <p className="text-sm text-gray-500">{new Date(expense.date).toLocaleDateString()}</p>
                                    {expense.type === ExpenseType.Supply && <p className="text-xs text-gray-600">{expense.quantity} x ${expense.unitCost.toLocaleString('es-AR')}</p>}
                                    {expense.type === ExpenseType.Trip && <p className="text-xs text-gray-600">{expense.kilometers} km</p>}
                                </div>
                                <div className="text-right flex-shrink-0 ml-4">
                                    <p className="font-extrabold text-xl text-gray-900">${(expense.type === ExpenseType.Trip ? expense.cost : expense.totalCost).toLocaleString('es-AR')}</p>
                                    <div className="mt-2">
                                        <button onClick={() => handleOpenModal(expense)} className="p-1 text-blue-600 hover:text-blue-800"><Icon name="edit" className="w-5 h-5"/></button>
                                        <button onClick={() => handleDelete(expense)} className="p-1 text-red-600 hover:text-red-800"><Icon name="trash" className="w-5 h-5"/></button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {isModalOpen && (
                <Modal 
                    isOpen={isModalOpen} 
                    onClose={handleCloseModal} 
                    title={expenseToEdit ? 'Editar Gasto' : 'Añadir Nuevo Gasto'}
                    footer={
                        <div className="flex justify-end pt-4 gap-3">
                            <button type="button" onClick={handleCloseModal} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">Cancelar</button>
                            <button type="submit" form={formId} className="px-6 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-lg">Guardar Gasto</button>
                        </div>
                    }
                >
                    <ExpenseForm onSave={handleSaveExpense} formId={formId} expenseToEdit={expenseToEdit} />
                </Modal>
            )}
            <style>{`.input-style { border: 1px solid #d1d5db; border-radius: 0.375rem; padding: 0.5rem 0.75rem; width: 100%; background: white; }`}</style>
        </div>
    );
};