import { useState } from "react";
import { Modal } from "./Modal";
import { PaymentMethod, Sale, Payment } from "../types";

interface PaymentModalProps {
    sale: Sale;
    isOpen: boolean;
    onClose: () => void;
    onSave: (updatedSale: Sale) => void;
}

export const PaymentModal = ({
    sale,
    isOpen,
    onClose,
    onSave
}: PaymentModalProps) => {

    const totalPaid =
        sale.payments?.reduce(
            (t, p) => t + p.amount,
            0
        ) || 0;

    const balance =
        sale.totalAmount - totalPaid;

    const [amount, setAmount] = useState(balance);

    const [paymentMethod, setPaymentMethod] =
        useState<PaymentMethod>("Efectivo");

    const [observation, setObservation] =
        useState("");

    const handleSave = () => {

        if (amount <= 0) {
            alert("Debe ingresar un importe.");
            return;
        }

        if (amount > balance) {
            alert("El importe supera el saldo pendiente.");
            return;
        }

        const payment: Payment = {

            id: crypto.randomUUID(),

            amount,

            paymentMethod,

            date: new Date().toISOString(),

            observation

        };

        const payments = [
            ...(sale.payments || []),
            payment
        ];

        const paid =
            payments.reduce(
                (t, p) => t + p.amount,
                0
            );

const newStatus =
    paid >= sale.totalAmount
        ? "PAID"
        : "PARTIAL";

onSave({

    ...sale,

    payments,

    paymentStatus: newStatus,

    isPaid: newStatus === "PAID"

});
        onClose();

    };

    return (

        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Registrar pago"
        >

            <div className="space-y-4">

                <div>

                    <label className="block text-sm font-medium">
                        Total venta
                    </label>

                    <div className="font-bold text-lg">
                        $
                        {sale.totalAmount.toLocaleString("es-AR")}
                    </div>

                </div>

                <div>

                    <label className="block text-sm font-medium">
                        Pagado
                    </label>

                    <div className="text-green-700 font-bold">
                        $
                        {totalPaid.toLocaleString("es-AR")}
                    </div>

                </div>

                <div>

                    <label className="block text-sm font-medium">
                        Saldo pendiente
                    </label>

                    <div className="text-red-700 font-bold">
                        $
                        {balance.toLocaleString("es-AR")}
                    </div>

                </div>

                <div>

                    <label className="block text-sm font-medium">
                        Importe
                    </label>

                    <input
                        type="number"
                        className="input-style"
                        min={1}
                        max={balance}
                        value={amount}
                        onChange={(e) =>
                            setAmount(Number(e.target.value))
                        }
                    />

                </div>

                <div>

                    <label className="block text-sm font-medium">
                        Método
                    </label>

                    <select
                        className="input-style"
                        value={paymentMethod}
                        onChange={(e) =>
                            setPaymentMethod(
                                e.target.value as PaymentMethod
                            )
                        }
                    >
                        <option>Efectivo</option>
                        <option>Transferencia</option>
                        <option>Mercado Pago</option>
                        <option>Tarjeta</option>
                    </select>

                </div>

                <div>

                    <label className="block text-sm font-medium">
                        Observación
                    </label>

                    <textarea
                        className="input-style"
                        rows={3}
                        value={observation}
                        onChange={(e) =>
                            setObservation(e.target.value)
                        }
                    />

                </div>

                <div className="flex justify-end gap-3 pt-4">

                    <button
                        onClick={onClose}
                        className="px-4 py-2 bg-gray-300 rounded"
                    >
                        Cancelar
                    </button>

                    <button
                        onClick={handleSave}
                        className="px-5 py-2 bg-green-600 text-white rounded"
                    >
                        Registrar pago
                    </button>

                </div>

            </div>

        </Modal>

    );

};