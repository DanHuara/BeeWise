import { useState, useMemo } from 'react';
import { Sale, Product, SaleItem, PaymentMethod, PriceType, Client, StockItem, StockCategory } from '../types';
import { Icon } from './Icon';
import { Modal } from './Modal';

interface SaleFormProps {
    products: Product[];
    clients: Client[];
    stockItems: StockItem[];
    onSave: (saleData: Omit<Sale, 'id' | 'timestamp'>, createNewClient: boolean) => void;
    formId: string;
}

const SaleForm = ({ products, clients, stockItems, onSave, formId }: SaleFormProps) => {
    const saleableProducts = useMemo(() => {
        const stockItemIds = new Set(stockItems.filter(si => si.category === StockCategory.FinishedProduct).map(si => si.id));
        return products.filter(p => p.stockItemId && stockItemIds.has(p.stockItemId));
    }, [products, stockItems]);
    
    const [selectedClientId, setSelectedClientId] = useState('anonymous');
    const [manualClientName, setManualClientName] = useState('');
    const [saveNewClient, setSaveNewClient] = useState(true);
    const [priceType, setPriceType] = useState<PriceType>('Minorista');
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Efectivo');
    const [isPaid, setIsPaid] = useState(true);
    const [items, setItems] = useState<SaleItem[]>([]);
    
    const [selectedProductId, setSelectedProductId] = useState<string>(saleableProducts[0]?.id || '');
    const [quantity, setQuantity] = useState(1);
    
    const totalAmount = useMemo(() => {
        return items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    }, [items]);
    
    const isAnonymous = selectedClientId === 'anonymous';

    const handleAddItem = () => {
        const product = saleableProducts.find(p => p.id === selectedProductId);
        if (!product || quantity <= 0) return;
        if (items.some(item => item.productId === product.id)) {
            alert('Este producto ya está en la venta.');
            return;
        }
        const unitPrice = priceType === 'Mayorista' ? product.wholesalePrice : product.retailPrice;
        const newItem: SaleItem = {
            productId: product.id,
            productName: `${product.name} (${product.weight}g)`,
            quantity,
            unitPrice,
        };
        setItems(currentItems => [...currentItems, newItem]);
        setQuantity(1);
        if (saleableProducts.length > 0) setSelectedProductId(saleableProducts[0].id);
    };

    const handleRemoveItem = (productId: string) => {
        setItems(currentItems => currentItems.filter(item => item.productId !== productId));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (items.length === 0) {
            alert("Debes añadir al menos un producto a la venta.");
            return;
        }
        const clientName = isAnonymous ? manualClientName.trim() || 'Anónimo' : clients.find(c => c.id === selectedClientId)?.name || 'Anónimo';
        onSave({
            items,
            clientId: isAnonymous ? undefined : selectedClientId,
            clientName,
            paymentMethod,
            priceType,
            totalAmount,
            isPaid
        }, isAnonymous && !!manualClientName.trim() && saveNewClient);
    };

    return (
        <form id={formId} onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Cliente</label>
                    <select value={selectedClientId} onChange={e => setSelectedClientId(e.target.value)} className="input-style">
                        <option value="anonymous">Anónimo / Nuevo</option>
                        {clients.map(client => <option key={client.id} value={client.id}>{client.name}</option>)}
                    </select>
                </div>
                {isAnonymous && (
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Nombre (si es nuevo)</label>
                        <input type="text" value={manualClientName} onChange={e => setManualClientName(e.target.value)} className="input-style" placeholder="Nombre del cliente" />
                         <div className="mt-2 flex items-center">
                            <input type="checkbox" id="saveNewClient" checked={saveNewClient} onChange={(e) => setSaveNewClient(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-amber-600 focus:ring-amber-500" />
                            <label htmlFor="saveNewClient" className="ml-2 text-sm text-gray-700">Guardar este nuevo cliente en mi lista</label>
                        </div>
                    </div>
                )}
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de Precio</label>
                    <select value={priceType} onChange={e => setPriceType(e.target.value as PriceType)} className="input-style" disabled={items.length > 0}>
                        <option value="Minorista">Minorista</option>
                        <option value="Mayorista">Mayorista</option>
                    </select>
                    {items.length > 0 && <p className="text-xs text-gray-500 mt-1">Cambia el tipo de precio antes de añadir productos.</p>}
                </div>
            </div>

            <div className="pt-4 border-t">
                <h3 className="font-semibold text-lg text-gray-800 mb-2">Productos</h3>
                {saleableProducts.length > 0 ? (
                    <div className="grid grid-cols-[1fr_5rem_auto] items-end gap-2">
                        <div className="min-w-0">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Producto</label>
                            <select value={selectedProductId} onChange={e => setSelectedProductId(e.target.value)} className="input-style">
                                {saleableProducts.map(p => <option key={p.id} value={p.id}>{p.name} ({p.weight}g)</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Cant.</label>
                            <input type="number" min="1" value={quantity} onChange={e => setQuantity(Number(e.target.value))} className="input-style text-center"/>
                        </div>
                        <div>
                            <button type="button" onClick={handleAddItem} className="px-3 py-2 bg-amber-500 text-white rounded-md hover:bg-amber-600 h-10 flex-shrink-0">Añadir</button>
                        </div>
                    </div>
                ) : (
                    <div className="text-center p-4 bg-gray-100 rounded-md">
                        <p className="text-gray-600">No hay productos disponibles para la venta. Primero, crea un producto y vincúlalo a un ítem de stock en la sección "Productos".</p>
                    </div>
                )}
            </div>
            
            {items.length > 0 && (
                <div className="space-y-2">
                    {items.map(item => (
                        <div key={item.productId} className="flex justify-between items-center bg-gray-100 p-2 rounded-md">
                            <div>
                                <p className="font-semibold">{item.productName}</p>
                                <p className="text-sm text-gray-600">{item.quantity} x ${item.unitPrice.toLocaleString('es-AR')}</p>
                            </div>
                            <div className="flex items-center gap-4">
                               <p className="font-semibold">${(item.quantity * item.unitPrice).toLocaleString('es-AR')}</p>
                                <button type="button" onClick={() => handleRemoveItem(item.productId)} className="text-red-500 hover:text-red-700"><Icon name="trash" className="w-5 h-5"/></button>
                            </div>
                        </div>
                    ))}
                    <div className="text-right font-bold text-xl pr-2 pt-2 border-t">
                        TOTAL: ${totalAmount.toLocaleString('es-AR')}
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t pt-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Método de Pago</label>
                    <select value={paymentMethod} onChange={e => setPaymentMethod(e.target.value as PaymentMethod)} className="input-style">
                        <option>Efectivo</option>
                        <option>Transferencia</option>
                        <option>Mercado Pago</option>
                        <option>Tarjeta</option>
                    </select>
                </div>
                <div className="flex items-center justify-start md:justify-end h-full pt-6">
                    <input type="checkbox" id="isPaid" checked={isPaid} onChange={e => setIsPaid(e.target.checked)} className="h-5 w-5 rounded border-gray-300 text-amber-600 focus:ring-amber-500"/>
                    <label htmlFor="isPaid" className="ml-2 text-gray-700 font-medium">¿Pago recibido?</label>
                </div>
            </div>
            
            <style>{`.input-style { border: 1px solid #d1d5db; border-radius: 0.375rem; padding: 0.5rem 0.75rem; width: 100%; background: white; } .input-style:focus { outline: 2px solid #f59e0b; border-color: #f59e0b; } .input-style:disabled { background: #f3f4f6; color: #6b7280; }`}</style>
        </form>
    );
};


interface SaleSummaryProps { sale: Sale; }
const SaleSummary = ({ sale }: SaleSummaryProps) => {
    const handlePrint = () => {
        const appElement = document.querySelector<HTMLDivElement>('#root > div');
        if(appElement) appElement.classList.add('printable-modal');
        window.print();
        if(appElement) appElement.classList.remove('printable-modal');
    }
    return (
        <div className="printable-content">
            <div className="p-2 space-y-4">
                <div className="text-center"><h4 className="font-bold text-xl">Resumen de Venta</h4><p className="text-sm text-gray-500">{new Date(sale.timestamp).toLocaleString()}</p></div>
                <div className="border-t border-b py-2"><p><strong>Cliente:</strong> {sale.clientName}</p></div>
                <table className="w-full text-left">
                    <thead><tr className="border-b"><th className="py-2">Producto</th><th className="text-center">Cant.</th><th className="text-right">Precio</th><th className="text-right">Subtotal</th></tr></thead>
                    <tbody>{sale.items.map(item => (<tr key={item.productId} className="border-b"><td className="py-2">{item.productName}</td><td className="text-center">{item.quantity}</td><td className="text-right">${item.unitPrice.toLocaleString('es-AR')}</td><td className="text-right">${(item.quantity * item.unitPrice).toLocaleString('es-AR')}</td></tr>))}</tbody>
                </table>
                <div className="flex justify-end pt-2"><div className="text-right"><p className="font-bold text-2xl">TOTAL: ${sale.totalAmount.toLocaleString('es-AR')}</p><p className={`font-semibold ${sale.isPaid ? 'text-green-600' : 'text-red-600'}`}>{sale.isPaid ? 'Pagado' : 'Pendiente de Pago'}</p></div></div>
            </div>
            <div className="p-4 bg-gray-100 text-right no-print"><button onClick={handlePrint} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg flex items-center shadow-md ml-auto"><Icon name="download" className="w-5 h-5 mr-2" />Imprimir / Guardar PDF</button></div>
        </div>
    );
};


interface SalesListProps {
  sales: Sale[];
  products: Product[];
  clients: Client[];
  stockItems: StockItem[];
  onAddSale: (saleData: Omit<Sale, 'id' | 'timestamp'>, createNewClient: boolean) => void;
  onUpdateSale: (sale: Sale) => void;
}

export const SalesList = ({ sales, products, clients, stockItems, onAddSale, onUpdateSale }: SalesListProps) => {
    const [isFormModalOpen, setFormModalOpen] = useState(false);
    const [saleToView, setSaleToView] = useState<Sale | null>(null);
    const [showOnlyPending, setShowOnlyPending] = useState(false);
    const formId = "sale-form";

    const handleSaveSale = (saleData: Omit<Sale, 'id' | 'timestamp'>, createNewClient: boolean) => {
        onAddSale(saleData, createNewClient);
        setFormModalOpen(false);
    };
    
    const handleMarkAsPaid = (sale: Sale) => onUpdateSale({ ...sale, isPaid: true });
    
    const filteredSales = useMemo(() => {
        const sortedSales = [...sales].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
        return showOnlyPending ? sortedSales.filter(s => !s.isPaid) : sortedSales;
    }, [sales, showOnlyPending]);

    return (
        <div className="p-4 md:p-6 pb-24">
            <header className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800 flex items-center"><Icon name="cash" className="w-8 h-8 mr-3 text-amber-500" />Registro de Ventas</h1>
                <button onClick={() => setFormModalOpen(true)} className="bg-amber-500 hover:bg-amber-600 text-white font-bold py-2 px-4 rounded-lg flex items-center shadow-md"><Icon name="plus" className="w-5 h-5 mr-2" />Nueva Venta</button>
            </header>

            <div className="mb-4 flex justify-end items-center">
                <label htmlFor="pendingToggle" className="mr-2 font-semibold text-gray-700">Mostrar sólo pendientes</label>
                <input type="checkbox" id="pendingToggle" checked={showOnlyPending} onChange={e => setShowOnlyPending(e.target.checked)} className="h-5 w-5 rounded border-gray-300 text-amber-600 focus:ring-amber-500" />
            </div>

            <div className="space-y-4">
                {filteredSales.length === 0 ? (
                    <div className="text-center py-16 px-6 bg-white rounded-lg shadow-md">
                        <Icon name="cash" className="mx-auto w-16 h-16 text-gray-300 mb-4" />
                        <h3 className="text-xl font-semibold text-gray-700">{showOnlyPending ? "No hay ventas pendientes" : "No se han registrado ventas"}</h3>
                    </div>
                ) : (
                    filteredSales.map(sale => (
                        <div key={sale.id} className="bg-white p-4 rounded-lg shadow-md border-l-4" style={{borderColor: sale.isPaid ? '#22c55e' : '#ef4444'}}>
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="font-bold text-lg text-gray-800">{sale.clientName}</p>
                                    <p className="text-sm text-gray-500">{new Date(sale.timestamp).toLocaleString()}</p>
                                    <div className="text-xs mt-2">{sale.items.map(item => <span key={item.productId} className="inline-block bg-gray-200 rounded-full px-2 py-1 mr-1 mb-1">{item.productName} (x{item.quantity})</span>)}</div>
                                </div>
                                <div className="text-right flex-shrink-0 ml-4 flex flex-col items-end">
                                    <p className="font-extrabold text-xl text-gray-900">${sale.totalAmount.toLocaleString('es-AR')}</p>
                                    {sale.isPaid ? <span className="font-semibold text-green-600 flex items-center justify-end gap-1 mt-1"><Icon name="check-circle" className="w-4 h-4" />Pagada</span> : <button onClick={() => handleMarkAsPaid(sale)} className="font-semibold text-red-600 bg-red-100 hover:bg-red-200 px-2 py-1 rounded-md text-sm mt-1">Marcar como Pagada</button>}
                                    <button onClick={() => setSaleToView(sale)} className="p-1 text-gray-500 hover:text-blue-600 mt-2" aria-label="Ver Resumen"><Icon name="receipt" className="w-5 h-5"/></button>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {isFormModalOpen && (
                <Modal isOpen={isFormModalOpen} onClose={() => setFormModalOpen(false)} title="Registrar Nueva Venta" footer={<div className="flex justify-end pt-4 gap-3"><button type="button" onClick={() => setFormModalOpen(false)} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">Cancelar</button><button type="submit" form={formId} className="px-6 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg">Registrar Venta</button></div>}>
                   <SaleForm products={products} clients={clients} stockItems={stockItems} onSave={handleSaveSale} formId={formId} />
                </Modal>
            )}

            {saleToView && (
                <Modal isOpen={!!saleToView} onClose={() => setSaleToView(null)} title="Resumen de Venta" containerClassName="printable-modal">
                    <SaleSummary sale={saleToView} />
                </Modal>
            )}
        </div>
    );
};