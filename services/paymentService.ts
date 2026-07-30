import { Payment, PaymentStatus, Sale } from "../types";

/**
 * Devuelve la lista de pagos.
 */
export function getPayments(sale: Sale): Payment[] {
    return sale.payments ?? [];
}

/**
 * Total pagado.
 */
export function getTotalPaid(payments: Payment[]): number {

    return payments.reduce(
        (total, payment) => total + payment.amount,
        0
    );

}

/**
 * Calcula el estado de pago.
 */
export function getPaymentStatus(
    totalPaid: number,
    totalAmount: number
): PaymentStatus {

    if (totalPaid <= 0)
        return "PENDING";

    if (totalPaid < totalAmount)
        return "PARTIAL";

    return "PAID";
}

/**
 * Saldo pendiente.
 */
export function getBalance(sale: Sale): number {

    return Math.max(
        0,
        sale.totalAmount -
        getTotalPaid(getPayments(sale))
    );

}

/**
 * Puede recibir un nuevo pago.
 */
export function canReceivePayment(
    sale: Sale,
    amount: number
): boolean {

    if (amount <= 0)
        return false;

    return amount <= getBalance(sale);

}

/**
 * Agrega un pago.
 */
export function addPayment(
    sale: Sale,
    payment: Payment
): Sale {

    if (!canReceivePayment(sale, payment.amount))
        throw new Error("El importe supera el saldo pendiente.");

    const payments = [
        ...getPayments(sale),
        payment
    ];

    const totalPaid = getTotalPaid(payments);

    return {

        ...sale,

        payments,

        paymentStatus: getPaymentStatus(
            totalPaid,
            sale.totalAmount
        ),

        isPaid:
            getPaymentStatus(
                totalPaid,
                sale.totalAmount
            ) === "PAID"

    };

}