import { PaymentModal } from "./PaymentModal";
import { useState, useMemo } from 'react';
import {
    Sale,
    Product,
    SaleItem,
    PaymentMethod,
    PriceType,
    Client,
    StockItem,
    StockCategory,
    Payment
} from '../types';

import { Icon } from './Icon';
import { Modal } from './Modal';

interface SaleFormProps {
    products: Product[];
    clients: Client[];
    stockItems: StockItem[];
    onSave: (
        saleData: Omit<Sale, 'id' | 'timestamp'>,
        createNewClient: boolean
    ) => void;
    formId: string;
}

const SaleForm = ({
    products,
    clients,
    stockItems,
    onSave,
    formId,
}: SaleFormProps) => {

    const saleableProducts = useMemo(() => {

        const stockItemIds = new Set(
            stockItems
                .filter(
                    s => s.category === StockCategory.FinishedProduct
                )
                .map(s => s.id)
        );

        return products.filter(
            p => p.stockItemId && stockItemIds.has(p.stockItemId)
        );

    }, [products, stockItems]);

    const [selectedClientId, setSelectedClientId] =
        useState("anonymous");

    const [manualClientName, setManualClientName] =
        useState("");

    const [saveNewClient, setSaveNewClient] =
        useState(true);

    const [priceType, setPriceType] =
        useState<PriceType>("Minorista");

    const [paymentMethod, setPaymentMethod] =
        useState<PaymentMethod>("Efectivo");

    const [initialPayment, setInitialPayment] =
        useState(0);

    const [items, setItems] =
        useState<SaleItem[]>([]);

    const [selectedProductId, setSelectedProductId] =
        useState(saleableProducts[0]?.id || "");

    const [quantity, setQuantity] =
        useState(1);

    const totalAmount = useMemo(() => {

        return items.reduce(
            (sum, item) => sum + item.unitPrice * item.quantity,
            0
        );

    }, [items]);

    const isAnonymous =
        selectedClientId === "anonymous";

    const handleAddItem = () => {

        const product = saleableProducts.find(
            p => p.id === selectedProductId
        );

        if (!product) return;

        if (quantity <= 0) return;

        if (
            items.some(
                i => i.productId === product.id
            )
        ) {

            alert("Ese producto ya fue agregado.");

            return;

        }

        const unitPrice =
            priceType === "Mayorista"
                ? product.wholesalePrice
                : product.retailPrice;

        const newItem: SaleItem = {

            productId: product.id,

            productName:
                `${product.name} (${product.weight}g)`,

            quantity,

            unitPrice

        };

        setItems(prev => [...prev, newItem]);

        setQuantity(1);

        if (saleableProducts.length > 0) {

            setSelectedProductId(
                saleableProducts[0].id
            );

        }

    };

    const handleRemoveItem = (
        productId: string
    ) => {

        setItems(prev =>
            prev.filter(
                i => i.productId !== productId
            )
        );

    };

    const handleSubmit = (
        e: React.FormEvent
    ) => {

        e.preventDefault();

        if (items.length === 0) {

            alert(
                "Debe agregar al menos un producto."
            );

            return;

        }

        if (initialPayment < 0) {

            alert(
                "El pago no puede ser negativo."
            );

            return;

        }

        if (initialPayment > totalAmount) {

            alert(
                "El pago supera el total de la venta."
            );

            return;

        }

        const clientName = isAnonymous
            ? manualClientName.trim() || "Anónimo"
            : (
                clients.find(
                    c => c.id === selectedClientId
                )?.name || "Anónimo"
            );

        const payments: Payment[] =
            initialPayment > 0
                ? [
                    {
                        id: crypto.randomUUID(),
                        amount: initialPayment,
                        paymentMethod,
                        date: new Date().toISOString()
                    }
                ]
                : [];

        onSave(
            {
                items,

                clientId:
                    isAnonymous
                        ? undefined
                        : selectedClientId,

                clientName,

                paymentMethod,

                priceType,

                totalAmount,

                isPaid:
                    initialPayment >= totalAmount,

                payments,

                paymentStatus: undefined
            },
            isAnonymous &&
                !!manualClientName.trim() &&
                saveNewClient
        );

    };

    return (
        <form
            id={formId}
            onSubmit={handleSubmit}
            className="space-y-4"
        >

            <div className="space-y-4">

                <div>

                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Cliente
                    </label>

                    <select
                        value={selectedClientId}
                        onChange={(e) =>
                            setSelectedClientId(e.target.value)
                        }
                        className="input-style"
                    >

                        <option value="anonymous">
                            Anónimo / Nuevo
                        </option>

                        {clients.map(client => (

                            <option
                                key={client.id}
                                value={client.id}
                            >
                                {client.name}
                            </option>

                        ))}

                    </select>

                </div>

                {isAnonymous && (

                    <div>

                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Nombre del cliente
                        </label>

                        <input
                            type="text"
                            value={manualClientName}
                            onChange={(e) =>
                                setManualClientName(e.target.value)
                            }
                            className="input-style"
                        />

                        <div className="mt-2 flex items-center">

                            <input
                                id="saveNewClient"
                                type="checkbox"
                                checked={saveNewClient}
                                onChange={(e) =>
                                    setSaveNewClient(
                                        e.target.checked
                                    )
                                }
                                className="h-4 w-4"
                            />

                            <label
                                htmlFor="saveNewClient"
                                className="ml-2 text-sm"
                            >
                                Guardar cliente
                            </label>

                        </div>

                    </div>

                )}

                <div>

                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Tipo de precio
                    </label>

                    <select
                        value={priceType}
                        onChange={(e) =>
                            setPriceType(
                                e.target.value as PriceType
                            )
                        }
                        disabled={items.length > 0}
                        className="input-style"
                    >

                        <option value="Minorista">
                            Minorista
                        </option>

                        <option value="Mayorista">
                            Mayorista
                        </option>

                    </select>

                </div>

            </div>

            <div className="border-t pt-4">

                <h3 className="font-semibold mb-3">
                    Productos
                </h3>

                {saleableProducts.length > 0 ? (

                    <div className="grid grid-cols-[1fr_70px_auto] gap-2">

                        <select
                            value={selectedProductId}
                            onChange={(e) =>
                                setSelectedProductId(
                                    e.target.value
                                )
                            }
                            className="input-style"
                        >

                            {saleableProducts.map(product => (

                                <option
                                    key={product.id}
                                    value={product.id}
                                >
                                    {product.name}
                                    {" "}
                                    ({product.weight}g)
                                </option>

                            ))}

                        </select>

                        <input
                            type="number"
                            min={1}
                            value={quantity}
                            onChange={(e) =>
                                setQuantity(
                                    Number(e.target.value)
                                )
                            }
                            className="input-style text-center"
                        />

                        <button
                            type="button"
                            onClick={handleAddItem}
                            className="bg-amber-500 text-white rounded px-3"
                        >
                            Añadir
                        </button>

                    </div>

                ) : (

                    <div className="bg-gray-100 p-4 rounded text-center">

                        No existen productos para vender.

                    </div>

                )}

            </div>

            {items.length > 0 && (

                <div className="space-y-2">

                    {items.map(item => (

                        <div
                            key={item.productId}
                            className="flex justify-between bg-gray-100 rounded p-2"
                        >

                            <div>

                                <strong>
                                    {item.productName}
                                </strong>

                                <div className="text-sm text-gray-600">

                                    {item.quantity}
                                    {" x "}
                                    $
                                    {item.unitPrice.toLocaleString("es-AR")}

                                </div>

                            </div>

                            <div className="flex items-center gap-4">

                                <strong>

                                    $

                                    {(item.quantity * item.unitPrice)
                                        .toLocaleString("es-AR")}

                                </strong>

                                <button
                                    type="button"
                                    onClick={() =>
                                        handleRemoveItem(item.productId)
                                    }
                                >
                                    <Icon
                                        name="trash"
                                        className="w-5 h-5 text-red-500"
                                    />
                                </button>

                            </div>

                        </div>

                    ))}

                    <div className="text-right font-bold text-xl border-t pt-3">

                        TOTAL:
                        {" "}
                        $
                        {totalAmount.toLocaleString("es-AR")}

                    </div>

                </div>

            )}

            <div className="border-t pt-4 grid md:grid-cols-2 gap-4">

                <div>

                    <label className="block text-sm font-medium mb-1">
                        Método de pago
                    </label>

                    <select
                        value={paymentMethod}
                        onChange={(e) =>
                            setPaymentMethod(
                                e.target.value as PaymentMethod
                            )
                        }
                        className="input-style"
                    >

                        <option>Efectivo</option>
                        <option>Transferencia</option>
                        <option>Mercado Pago</option>
                        <option>Tarjeta</option>

                    </select>

                </div>

                <div>

                    <label className="block text-sm font-medium mb-1">
                        Pago recibido
                    </label>

                    <input
                        type="number"
                        min={0}
                        max={totalAmount}
                        value={initialPayment}
                        onChange={(e) =>
                            setInitialPayment(
                                Number(e.target.value)
                            )
                        }
                        className="input-style"
                    />

                    <p className="text-xs text-gray-500 mt-1">
                        Puede ingresar 0 para dejar la venta pendiente,
                        un importe parcial o el total.
                    </p>

                </div>

            </div>

            <style>{`
                .input-style{
                    width:100%;
                    border:1px solid #d1d5db;
                    border-radius:.375rem;
                    padding:.5rem .75rem;
                    background:white;
                }

                .input-style:focus{
                    outline:2px solid #f59e0b;
                    border-color:#f59e0b;
                }
            `}
            </style>

        </form>
    );

};
interface SaleSummaryProps {
    sale: Sale;
}

const SaleSummary = ({ sale }: SaleSummaryProps) => {

    const totalPaid = sale.payments?.reduce((sum, p) => sum + p.amount, 0) ?? 0;
    const pending = sale.totalAmount - totalPaid;

    const handlePrint = () => {
        const appElement = document.querySelector<HTMLDivElement>('#root > div');

        if (appElement) {
            appElement.classList.add('printable-modal');
        }

        window.print();

        if (appElement) {
            appElement.classList.remove('printable-modal');
        }
    };

    return (
        <div className="printable-content">

            <div className="p-2 space-y-4">

                <div className="text-center">
                    <h4 className="font-bold text-xl">
                        Resumen de Venta
                    </h4>

                    <p className="text-sm text-gray-500">
                        {new Date(sale.timestamp).toLocaleString()}
                    </p>
                </div>

                <div className="border-t border-b py-2">
                    <p>
                        <strong>Cliente:</strong> {sale.clientName}
                    </p>
                </div>

                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b">
                            <th className="py-2">Producto</th>
                            <th className="text-center">Cant.</th>
                            <th className="text-right">Precio</th>
                            <th className="text-right">Subtotal</th>
                        </tr>
                    </thead>

                    <tbody>
                        {sale.items.map(item => (
                            <tr key={item.productId} className="border-b">
                                <td className="py-2">{item.productName}</td>

                                <td className="text-center">
                                    {item.quantity}
                                </td>

                                <td className="text-right">
                                    ${item.unitPrice.toLocaleString('es-AR')}
                                </td>

                                <td className="text-right">
                                    ${(item.quantity * item.unitPrice).toLocaleString('es-AR')}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                <div className="border-t pt-3 space-y-1">

                    <div className="flex justify-between">
                        <span>Total</span>

                        <span className="font-bold">
                            ${sale.totalAmount.toLocaleString('es-AR')}
                        </span>
                    </div>

                    <div className="flex justify-between text-green-600">
                        <span>Pagado</span>

                        <span>
                            ${totalPaid.toLocaleString('es-AR')}
                        </span>
                    </div>

                    <div className="flex justify-between text-red-600">
                        <span>Saldo pendiente</span>

                        <span>
                            ${pending.toLocaleString('es-AR')}
                        </span>
                    </div>

                    <div className="pt-2 text-center">
                        <span className="font-semibold">
                            Estado:
                        </span>{" "}

                        {sale.paymentStatus === "PAID" && (
                            <span className="text-green-600 font-bold">
                                PAGADA
                            </span>
                        )}

                        {sale.paymentStatus === "PARTIAL" && (
                            <span className="text-yellow-600 font-bold">
                                PAGO PARCIAL
                            </span>
                        )}

                        {sale.paymentStatus === "PENDING" && (
                            <span className="text-red-600 font-bold">
                                PENDIENTE
                            </span>
                        )}
                    </div>

                </div>

            </div>

            <div className="p-4 bg-gray-100 text-right no-print">

                <button
                    onClick={handlePrint}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg flex items-center shadow-md ml-auto"
                >
                    <Icon
                        name="download"
                        className="w-5 h-5 mr-2"
                    />

                    Imprimir / Guardar PDF
                </button>

            </div>

        </div>
    );
};
export const SalesList = ({
    sales,
    products,
    clients,
    stockItems,
    onAddSale,
    onUpdateSale,
}: SalesListProps) => {

    const [saleToView, setSaleToView] = useState<Sale | null>(null);
    const [isFormModalOpen, setFormModalOpen] = useState(false);
    const [saleToPay, setSaleToPay] = useState<Sale | null>(null);
    const [showOnlyPending, setShowOnlyPending] = useState(false);

    const formId = "sale-form";

    const handleSaveSale = (
        saleData: Omit<Sale, "id" | "timestamp">,
        createNewClient: boolean
    ) => {
        onAddSale(saleData, createNewClient);
        setFormModalOpen(false);
    };

    const handleMarkAsPaid = (sale: Sale) => {

    const paid =
        sale.payments?.reduce(
            (t, p) => t + p.amount,
            0
        ) || 0;

    const remaining =
        sale.totalAmount - paid;

    if (remaining <= 0)
        return;

    const payment = {

        id: crypto.randomUUID(),

        amount: remaining,

        paymentMethod: sale.paymentMethod,

        date: new Date().toISOString(),

    };

    const payments = [
        ...(sale.payments || []),
        payment
    ];

    onUpdateSale({

        ...sale,

        payments,

        paymentStatus: "PAID"

    });

};

    const filteredSales = useMemo(() => {

        const ordered = [...sales].sort(
            (a, b) =>
                new Date(b.timestamp).getTime() -
                new Date(a.timestamp).getTime()
        );

        if (!showOnlyPending) return ordered;

        return ordered.filter(s => s.paymentStatus !== "PAID");

    }, [sales, showOnlyPending]);

    return (
        <div className="p-4 md:p-6 pb-24">

            <header className="flex justify-between items-center mb-6">

                <h1 className="text-3xl font-bold text-gray-800 flex items-center">
                    <Icon
                        name="cash"
                        className="w-8 h-8 mr-3 text-amber-500"
                    />
                    Registro de Ventas
                </h1>

                <button
                    onClick={() => setFormModalOpen(true)}
                    className="bg-amber-500 hover:bg-amber-600 text-white font-bold py-2 px-4 rounded-lg flex items-center shadow-md"
                >
                    <Icon
                        name="plus"
                        className="w-5 h-5 mr-2"
                    />
                    Nueva Venta
                </button>

            </header>

            <div className="mb-4 flex justify-end items-center">

                <label
                    htmlFor="pendingToggle"
                    className="mr-2 font-semibold"
                >
                    Mostrar sólo pendientes
                </label>

                <input
                    id="pendingToggle"
                    type="checkbox"
                    checked={showOnlyPending}
                    onChange={(e) =>
                        setShowOnlyPending(e.target.checked)
                    }
                />

            </div>

            <div className="space-y-4">

                {filteredSales.length === 0 ? (

                    <div className="bg-white rounded-lg shadow p-6 text-center">
                        No hay ventas.
                    </div>

                ) : (

                    filteredSales.map(sale => {

                        const totalPaid =
                            sale.payments?.reduce(
                                (t, p) => t + p.amount,
                                0
                            ) || 0;

                        const remaining =
                            sale.totalAmount - totalPaid;

                        return (

                            <div
                                key={sale.id}
                                className="bg-white rounded-lg shadow-md p-4 border-l-4"
                                style={{
                                    borderColor:
                                        sale.paymentStatus === "PAID"
                                            ? "#16a34a"
                                            : sale.paymentStatus === "PARTIAL"
                                            ? "#f59e0b"
                                            : "#ef4444"
                                }}
                            >

                                <div className="flex justify-between">

                                    <div>

                                        <h3 className="font-bold">
                                            {sale.clientName}
                                        </h3>

                                        <p className="text-sm text-gray-500">
                                            {new Date(
                                                sale.timestamp
                                            ).toLocaleString()}
                                        </p>

                                        <div className="mt-2">

                                            {sale.items.map(item => (

                                                <span
                                                    key={item.productId}
                                                    className="inline-block bg-gray-200 rounded-full px-2 py-1 mr-1 mb-1 text-xs"
                                                >
                                                    {item.productName}
                                                    {" "}
                                                    x{item.quantity}
                                                </span>

                                            ))}

                                        </div>

                                    </div>

                                    <div className="text-right">

                                        <div className="font-bold text-xl">
                                            $
                                            {sale.totalAmount.toLocaleString("es-AR")}
                                        </div>

                                        <div className="text-sm">
                                            Pagado:
                                            {" "}
                                            $
                                            {totalPaid.toLocaleString("es-AR")}
                                        </div>

                                        <div className="text-sm">
                                            Saldo:
                                            {" "}
                                            $
                                            {remaining.toLocaleString("es-AR")}
                                        </div>

                                        <div className="mt-2">

                                            {sale.paymentStatus === "PENDING" && (
                                                <span className="text-red-600 font-semibold">
                                                    Pendiente
                                                </span>
                                            )}

                                            {sale.paymentStatus === "PARTIAL" && (
                                                <span className="text-yellow-600 font-semibold">
                                                    Pago Parcial
                                                </span>
                                            )}

                                            {sale.paymentStatus === "PAID" && (
                                                <span className="text-green-600 font-semibold">
                                                    Pagada
                                                </span>
                                            )}

                                        </div>

                                        {sale.paymentStatus !== "PAID" && (

                                            <button
                                                className="mt-2 text-sm bg-green-600 text-white px-3 py-1 rounded"
                                                onClick={() => setSaleToPay(sale)}
                                            >
                                                Registrar pago
                                            </button>

                                        )}

                                        <button
                                            onClick={() =>
                                                setSaleToView(sale)
                                            }
                                            className="block ml-auto mt-2"
                                        >
                                            <Icon
                                                name="receipt"
                                                className="w-5 h-5"
                                            />
                                        </button>

                                    </div>

                                </div>

                            </div>

                        );

                    })

                )}

            </div>

            {isFormModalOpen && (

                <Modal
                    isOpen={true}
                    onClose={() => setFormModalOpen(false)}
                    title="Registrar Venta"
                    footer={
                        <div className="flex justify-end gap-3">

                            <button
                                onClick={() =>
                                    setFormModalOpen(false)
                                }
                            >
                                Cancelar
                            </button>

                            <button
                                type="submit"
                                form={formId}
                            >
                                Guardar
                            </button>

                        </div>
                    }
                >

                    <SaleForm
                        products={products}
                        clients={clients}
                        stockItems={stockItems}
                        onSave={handleSaveSale}
                        formId={formId}
                    />

                </Modal>

            )}

            {saleToView && (

                <Modal
                    isOpen={true}
                    onClose={() => setSaleToView(null)}
                    title="Resumen"
                >

                    <SaleSummary sale={saleToView} />

                </Modal>

            )}
            {saleToPay && (

    <PaymentModal

        sale={saleToPay}

        isOpen={true}

        onClose={() => setSaleToPay(null)}

        onSave={(updatedSale) => {

            onUpdateSale(updatedSale);

            setSaleToPay(null);

        }}

    />

)}

        </div>
    );

};
