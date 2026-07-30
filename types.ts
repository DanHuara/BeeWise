// En TypeScript, definimos 'tipos' para nuestras estructuras de datos.
// Esto es como definir un 'RECORD' en FoxPro o una 'estructura' en otros lenguajes.
// Ayuda a prevenir errores al asegurarnos de que siempre usamos la estructura de datos correcta.

// Define los tipos de notas que se pueden registrar para una colmena.
// 'enum' es una forma de crear un conjunto de constantes con nombre.
export enum NoteType {
  Text = 'text',
  Photo = 'photo',
  Audio = 'audio',
  AI = 'ai'
}

// Interfaz para una nota o evento registrado en una colmena.
export interface HiveNote {
  id: string; // Identificador único para cada nota.
  hiveId: string; // A qué colmena pertenece esta nota.
  type: NoteType; // El tipo de nota (texto, foto, etc.).
  content: string; // El contenido (texto, URL de la imagen, etc.).
  timestamp: string; // Fecha y hora en formato ISO.
}

// Interfaz para una colmena.
export interface Hive {
  id: string; // Identificador único.
  apiaryId: string; // A qué apiario pertenece.
  number: string; // Número o nombre identificador de la colmena.
  locationInApiary: string; // Ubicación específica dentro del apiario.
  queenInstallDate: string; // Fecha de instalación de la reina (en formato YYYY-MM-DD).
  hasSpecialFrames: boolean; // Si tiene cuadros para miel en sección.
}

// Interfaz para un apiario.
export interface Apiary {
  id:string; // Identificador único.
  name: string; // Nombre del apiario.
  location: string; // Ubicación (ej: coordenadas, dirección).
}

// --- Tipos para el Módulo de Productos ---

// Define los tipos de envase permitidos para un producto.
// Usar un 'type alias' como este previene errores de tipeo.
export type ContainerType = "Vidrio" | "PET" | "Lata" | "Otro";

// Interfaz para un Producto.
export interface Product {
  id: string; // Identificador único.
  name: string; // Nombre del producto, ej: "Miel de Eucalipto".
  containerType: ContainerType; // Tipo de envase.
  weight: number; // Peso en gramos.
  wholesalePrice: number; // Precio por mayor.
  retailPrice: number; // Precio por menor.
  stockItemId?: string; // NUEVO: ID del ítem de stock asociado (opcional).
}

// --- Tipos para el Módulo de Clientes ---
export interface Client {
  id: string;
  name: string;
  phone: string;
  address: string;
}

// --- Tipos para el Módulo de Ventas ---

export type PaymentMethod = "Efectivo" | "Transferencia" | "Mercado Pago" | "Tarjeta";
export type PriceType = "Minorista" | "Mayorista";

/**
 * Estado de una venta
 */
export type PaymentStatus = "PENDING" | "PARTIAL" | "PAID";

/**
 * Cada pago recibido para una venta.
 */
export interface Payment {
    id: string;
    amount: number;
    paymentMethod: PaymentMethod;
    date: string;
    observation?: string;

    createdBy?: string;
    receiptNumber?: string;
}

// Interfaz para un ítem dentro de una venta (un producto y su cantidad).
export interface SaleItem {
    productId: string;
    productName: string; // Se guarda para no tener que buscarlo después.
    quantity: number;
    unitPrice: number; // El precio al que se vendió, puede ser mayorista o minorista.
}

// Interfaz para una Venta. (MODIFICADA para incluir clientId)
export interface Sale {
    id: string;

    items: SaleItem[];

    clientId?: string;

    clientName: string;

    /**
     * Medio de pago utilizado al crear la venta.
     * Se mantiene por compatibilidad.
     */
    paymentMethod: PaymentMethod;

    priceType: PriceType;

    totalAmount: number;

    /**
     * Se mantiene temporalmente por compatibilidad
     * con la versión anterior.
     */
    isPaid: boolean;

    /**
     * NUEVO
     * Lista de pagos realizados.
     */
    payments?: Payment[];

    /**
     * NUEVO
     * Estado actual del cobro.
     */
    paymentStatus?: PaymentStatus;

    timestamp: string;
}

// --- NUEVO: Tipos para el Módulo de Gastos ---

// Un 'enum' para diferenciar los tipos de gastos.
export enum ExpenseType {
    Trip = 'trip',
    Supply = 'supply',
}

// Interfaz para un gasto de tipo Viaje.
export interface TripExpense {
    id: string;
    type: ExpenseType.Trip;
    date: string; // Fecha del viaje en formato YYYY-MM-DD
    kilometers: number;
    startTime: string; // Hora de inicio, ej "08:00"
    endTime: string; // Hora de fin, ej "17:00"
    withHelper: boolean;
    cost: number; // Costo asociado al viaje (ej: combustible)
}

// Interfaz para un gasto de tipo Insumo.
export interface SupplyExpense {
    id: string;
    type: ExpenseType.Supply;
    date: string; // Fecha de la compra en formato YYYY-MM-DD
    description: string; // ej: "Frascos de vidrio"
    capacity?: string; // ej: "500g"
    quantity: number;
    unitCost: number;
    logisticsCost: number; // Costo de envío o flete
    totalCost: number; // Calculado: quantity * unitCost + logisticsCost
}

// Un 'tipo de unión discriminada'. Una variable de tipo `Expense`
// puede ser un `TripExpense` O un `SupplyExpense`. El campo `type`
// nos permite saber cuál de los dos es en cada caso.
export type Expense = TripExpense | SupplyExpense;


// --- NUEVO: Tipos para el Módulo de Control de Stock ---

export enum StockCategory {
    FinishedProduct = 'FINISHED_PRODUCT',
    Packaging = 'PACKAGING',
    ApiaryMaterial = 'APIARY_MATERIAL',
}

export type UnitOfMeasure = 'unidades' | 'kg';

// El ítem de catálogo. Es el "qué". No tiene cantidad ni ubicación.
export interface StockItem {
    id: string;
    name: string; // Ej: "Miel de Eucalipto 500g", "Alza Estándar"
    category: StockCategory;
    unitOfMeasure: UnitOfMeasure;
    minStockLevel: number; // Nivel para alertas de stock bajo.
}

// La cantidad física de un ítem en un lugar. Es el "cuánto" y "dónde".
export interface StockHolding {
    id: string;
    stockItemId: string; // Vincula al StockItem
    location: string; // Ej: "Depósito Principal", "Apiario 1"
    quantity: number;
}

// Un registro de cada movimiento. Es el "porqué" del cambio de stock.
export interface StockMovement {
    id: string;
    stockHoldingId: string; // Vincula al StockHolding afectado
    type: 'INGRESO' | 'EGRESO';
    quantity: number; // Siempre positivo. El `type` define si suma o resta.
    reason: string; // Ej: "Compra", "Venta #123", "Ajuste manual", "Rotura"
    timestamp: string;
}


// --- Tipos para Módulo de Ajustes/Backup (MODIFICADO) ---
export interface BackupData {
  apiaries: Apiary[];
  hives: Hive[];
  notes: HiveNote[];
  products: Product[];
  sales: Sale[];
  clients: Client[];
  expenses: Expense[];
  // NUEVO: Datos de stock
  stockItems: StockItem[];
  stockHoldings: StockHolding[];
  stockMovements: StockMovement[];
}
