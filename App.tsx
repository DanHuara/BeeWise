import { useState, useCallback, useEffect } from 'react';
import { Apiary, Hive, HiveNote, NoteType, Product, Sale, Client, BackupData, Expense, ExpenseType, TripExpense, SupplyExpense, StockItem, StockHolding, StockMovement } from './types';
import useLocalStorage from './hooks/useLocalStorage';
import { ApiaryList } from './components/ApiaryList';
import { HiveList } from './components/HiveList';
import { HiveDetail } from './components/HiveDetail';
import { ProductList } from './components/ProductList';
import { SalesList } from './components/SalesList';
import { ClientList } from './components/ClientList';
import { ExpenseList } from './components/ExpenseList';
import { StockList } from './components/StockList';
import { Settings } from './components/Settings'; 
import { Nav, MainView } from './components/Nav';
import { Toast } from './components/Toast';
import { getPaymentStatus, getTotalPaid } from "./services/paymentService";

type ApiaryView = 'APIARY_LIST' | 'HIVE_LIST' | 'HIVE_DETAIL';

function App() {
  const [mainView, setMainView] = useState<MainView>('apiaries');
  const [apiaryView, setApiaryView] = useState<ApiaryView>('APIARY_LIST');
  const [selectedApiaryId, setSelectedApiaryId] = useState<string | null>(null);
  const [selectedHiveId, setSelectedHiveId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string>('');

  const [apiaries, setApiaries] = useLocalStorage<Apiary[]>('apiaries', []);
  const [hives, setHives] = useLocalStorage<Hive[]>('hives', []);
  const [notes, setNotes] = useLocalStorage<HiveNote[]>('notes', []);
  const [products, setProducts] = useLocalStorage<Product[]>('products', []);
  const [sales, setSales] = useLocalStorage<Sale[]>('sales', []);
  useEffect(() => {

    const migrated = sales.map(sale => {

        if (sale.payments)
            return sale;

          return {
              ...sale,
              payments: [],
              paymentStatus: sale.isPaid ? "PAID" : "PENDING"
          };
    });

    if (JSON.stringify(migrated) !== JSON.stringify(sales)) {

        setSales(migrated);

    }

}, []);

  const [clients, setClients] = useLocalStorage<Client[]>('clients', []);
  const [expenses, setExpenses] = useLocalStorage<Expense[]>('expenses', []);
  const [stockItems, setStockItems] = useLocalStorage<StockItem[]>('stockItems', []);
  const [stockHoldings, setStockHoldings] = useLocalStorage<StockHolding[]>('stockHoldings', []);
  const [stockMovements, setStockMovements] = useLocalStorage<StockMovement[]>('stockMovements', []);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);
  
  const addApiary = useCallback((name: string, location: string) => {
    const newApiary: Apiary = { id: crypto.randomUUID(), name, location };
    setApiaries(prev => [...prev, newApiary]);
    showToast('Apiario añadido con éxito');
  }, [setApiaries, showToast]);

  const addHive = useCallback((apiaryId: string, number: string, location: string, queenDate: string) => {
    const newHive: Hive = { id: crypto.randomUUID(), apiaryId, number, locationInApiary: location, queenInstallDate: queenDate, hasSpecialFrames: false };
    setHives(prev => [...prev, newHive]);
    showToast('Colmena añadida con éxito');
  }, [setHives, showToast]);

  const addNote = useCallback((hiveId: string, type: NoteType, content: string) => {
    const newNote: HiveNote = { id: crypto.randomUUID(), hiveId, type, content, timestamp: new Date().toISOString() };
    setNotes(prev => [...prev, newNote]);
    if (type !== NoteType.AI) showToast('Nota guardada');
  }, [setNotes, showToast]);

  const deleteNote = useCallback((noteId: string) => {
    setNotes(prev => prev.filter(note => note.id !== noteId));
    showToast('Nota eliminada');
  }, [setNotes, showToast]);

  const updateHive = useCallback((updatedHive: Hive) => {
      setHives(prevHives => prevHives.map(hive => hive.id === updatedHive.id ? updatedHive : hive));
      showToast('Colmena actualizada');
  }, [setHives, showToast]);

  const addProduct = useCallback((productData: Omit<Product, 'id'>) => {
    const newProduct: Product = { ...productData, id: crypto.randomUUID() };
    setProducts(prev => [...prev, newProduct]);
    showToast('Producto añadido con éxito');
  }, [setProducts, showToast]);

  const updateProduct = useCallback((updatedProduct: Product) => {
    setProducts(prev => prev.map(p => p.id === updatedProduct.id ? updatedProduct : p));
    showToast('Producto actualizado con éxito');
  }, [setProducts, showToast]);

  const deleteProduct = useCallback((productId: string) => {
    setProducts(prev => prev.filter(p => p.id !== productId));
    showToast('Producto eliminado');
  }, [setProducts, showToast]);

  const addClient = useCallback((clientData: Omit<Client, 'id'>) => {
    const newClient: Client = { ...clientData, id: crypto.randomUUID() };
    setClients(prev => [...prev, newClient]);
    showToast('Cliente añadido con éxito');
  }, [setClients, showToast]);

  const updateClient = useCallback((updatedClient: Client) => {
    setClients(prev => prev.map(c => c.id === updatedClient.id ? updatedClient : c));
    showToast('Cliente actualizado con éxito');
  }, [setClients, showToast]);

  const deleteClient = useCallback((clientId: string) => {
    setClients(prev => prev.filter(c => c.id !== clientId));
    showToast('Cliente eliminado');
  }, [setClients, showToast]);

  const addSale = useCallback((saleData: Omit<Sale, 'id' | 'timestamp'>, createNewClient: boolean) => {
    let finalSaleData = {
    ...saleData,
    payments: saleData.payments || []
    };

    if (createNewClient && saleData.clientName && !saleData.clientId) {
      const newClient: Client = { id: crypto.randomUUID(), name: saleData.clientName, phone: '', address: '' };
      setClients(prev => [...prev, newClient]);
      finalSaleData.clientId = newClient.id;
    }

   const totalPaid = getTotalPaid(finalSaleData.payments || []);

const newSale: Sale = {
    ...finalSaleData,
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),

    paymentStatus: getPaymentStatus(
        totalPaid,
        finalSaleData.totalAmount
    )
};

    setSales(prev => [...prev, newSale]);
    showToast('Venta registrada con éxito');
  }, [setSales, setClients, showToast]);

  const updateSale = useCallback((updatedSale: Sale) => {
    setSales(prev => prev.map(s => s.id === updatedSale.id ? updatedSale : s));
    showToast('Venta actualizada');
  }, [setSales, showToast]);

  const addExpense = useCallback((expenseData: Omit<Expense, 'id'>) => {
    const id = crypto.randomUUID();
    let newExpense: Expense;
    if (expenseData.type === ExpenseType.Trip) {
        newExpense = { id, ...(expenseData as Omit<TripExpense, 'id'>) };
    } else {
        newExpense = { id, ...(expenseData as Omit<SupplyExpense, 'id'>) };
    }
    setExpenses(prev => [...prev, newExpense]);
    showToast('Gasto registrado con éxito');
  }, [setExpenses, showToast]);

  const updateExpense = useCallback((updatedExpense: Expense) => {
      setExpenses(prev => prev.map(e => e.id === updatedExpense.id ? updatedExpense : e));
      showToast('Gasto actualizado con éxito');
  }, [setExpenses, showToast]);

  const deleteExpense = useCallback((expenseId: string) => {
      setExpenses(prev => prev.filter(e => e.id !== expenseId));
      showToast('Gasto eliminado');
  }, [setExpenses, showToast]);

  const addStockItem = useCallback((itemData: Omit<StockItem, 'id'>) => {
    const newItem: StockItem = { ...itemData, id: crypto.randomUUID() };
    setStockItems(prev => [...prev, newItem]);
    showToast('Ítem de stock añadido al catálogo');
  }, [setStockItems, showToast]);

  const updateStockItem = useCallback((updatedItem: StockItem) => {
    setStockItems(prev => prev.map(item => item.id === updatedItem.id ? updatedItem : item));
    showToast('Ítem de stock actualizado');
  }, [setStockItems, showToast]);

  const addStockMovement = useCallback((data: { stockItemId: string, type: 'INGRESO' | 'EGRESO', quantity: number, location: string, reason: string }) => {
    if (!data.location.trim()) {
        showToast('Error: La ubicación no puede estar vacía.');
        return;
    }
    let holding = stockHoldings.find(h => h.stockItemId === data.stockItemId && h.location === data.location);
    const movementQuantity = data.type === 'INGRESO' ? data.quantity : -data.quantity;
    if (holding) {
        const updatedHolding = { ...holding, quantity: holding.quantity + movementQuantity };
        setStockHoldings(prev => prev.map(h => h.id === updatedHolding.id ? updatedHolding : h));
    } else {
        if (data.type === 'INGRESO') {
            holding = { id: crypto.randomUUID(), stockItemId: data.stockItemId, location: data.location, quantity: data.quantity };
            setStockHoldings(prev => [...prev, holding]);
        } else {
            showToast('Error: No se puede registrar un egreso de un ítem sin stock en esta ubicación.');
            return;
        }
    }
    const newMovement: StockMovement = { id: crypto.randomUUID(), stockHoldingId: holding.id, type: data.type, quantity: data.quantity, reason: data.reason, timestamp: new Date().toISOString() };
    setStockMovements(prev => [...prev, newMovement]);
    showToast(`Movimiento de stock registrado: ${data.type} de ${data.quantity} en ${data.location}`);
  }, [stockHoldings, setStockHoldings, setStockMovements, showToast]);
  
  const handleImportData = useCallback((backupData: BackupData) => {
    try {
      window.localStorage.setItem('apiaries', JSON.stringify(backupData.apiaries || []));
      window.localStorage.setItem('hives', JSON.stringify(backupData.hives || []));
      window.localStorage.setItem('notes', JSON.stringify(backupData.notes || []));
      window.localStorage.setItem('products', JSON.stringify(backupData.products || []));
      window.localStorage.setItem('clients', JSON.stringify(backupData.clients || []));
      window.localStorage.setItem('sales', JSON.stringify(backupData.sales || []));
      window.localStorage.setItem('expenses', JSON.stringify(backupData.expenses || []));
      window.localStorage.setItem('stockItems', JSON.stringify(backupData.stockItems || []));
      window.localStorage.setItem('stockHoldings', JSON.stringify(backupData.stockHoldings || []));
      window.localStorage.setItem('stockMovements', JSON.stringify(backupData.stockMovements || []));
      
      const summary = [`Apiarios: ${backupData.apiaries?.length || 0}`, `Colmenas: ${backupData.hives?.length || 0}`, `Productos: ${backupData.products?.length || 0}`].join(', ');
      window.sessionStorage.setItem('import_summary', `Importación completa. ${summary}`);
      window.location.reload();
    } catch (error) {
      console.error("Error al escribir datos durante la importación:", error);
      showToast("Error crítico al escribir los datos importados.");
    }
  }, [showToast]);

  useEffect(() => {
    const summary = window.sessionStorage.getItem('import_summary');
    if (summary) {
      showToast(summary);
      window.sessionStorage.removeItem('import_summary');
    }
  }, [showToast]);
  
  const selectApiary = (apiaryId: string) => { setSelectedApiaryId(apiaryId); setApiaryView('HIVE_LIST'); };
  const selectHive = (hiveId: string) => { setSelectedHiveId(hiveId); setApiaryView('HIVE_DETAIL'); };
  const goBackToApiaries = () => { setApiaryView('APIARY_LIST'); setSelectedApiaryId(null); };
  const goBackToHives = () => { setApiaryView('HIVE_LIST'); setSelectedHiveId(null); };
  
  const handleNav = (view: MainView) => {
      setMainView(view);
      if (view !== 'apiaries') {
        setApiaryView('APIARY_LIST');
        setSelectedApiaryId(null);
        setSelectedHiveId(null);
      }
  };

  const renderApiaryContent = () => {
    switch (apiaryView) {
      case 'HIVE_DETAIL':
        const currentHive = hives.find(h => h.id === selectedHiveId);
        if (!currentHive) { goBackToHives(); return null; }
        return <HiveDetail hive={currentHive} notes={notes.filter(n => n.hiveId === selectedHiveId)} onAddNote={addNote} onDeleteNote={deleteNote} onBack={goBackToHives} onUpdateHive={updateHive}/>;
      case 'HIVE_LIST':
        const currentApiary = apiaries.find(a => a.id === selectedApiaryId);
        if (!currentApiary) { goBackToApiaries(); return null; }
        return <HiveList apiary={currentApiary} hives={hives.filter(h => h.apiaryId === selectedApiaryId)} onSelectHive={selectHive} onAddHive={addHive} onBack={goBackToApiaries}/>;
      case 'APIARY_LIST':
      default:
        return <ApiaryList apiaries={apiaries} onSelectApiary={selectApiary} onAddApiary={addApiary}/>;
    }
  };

  const renderContent = () => {
      switch (mainView) {
          case 'products':
              return <ProductList products={products} stockItems={stockItems} onAddProduct={addProduct} onUpdateProduct={updateProduct} onDeleteProduct={deleteProduct} />;
          case 'sales':
              return <SalesList sales={sales} products={products} clients={clients} stockItems={stockItems} onAddSale={addSale} onUpdateSale={updateSale}/>;
          case 'clients':
              return <ClientList clients={clients} sales={sales} onAddClient={addClient} onUpdateClient={updateClient} onDeleteClient={deleteClient} />;
          case 'gastos':
              return <ExpenseList expenses={expenses} onAddExpense={addExpense} onUpdateExpense={updateExpense} onDeleteExpense={deleteExpense} />;
          case 'stock':
              return <StockList stockItems={stockItems} stockHoldings={stockHoldings} onAddStockItem={addStockItem} onUpdateStockItem={updateStockItem} onAddStockMovement={addStockMovement} />;
          case 'settings':
              return <Settings data={{ apiaries, hives, notes, products, sales, clients, expenses, stockItems, stockHoldings, stockMovements }} onImport={handleImportData} showToast={showToast} />;
          case 'apiaries':
          default:
              return renderApiaryContent();
      }
  };

  return (
    <div className="min-h-screen bg-amber-50 text-gray-800 font-sans">
      <main className="max-w-7xl mx-auto">{renderContent()}</main>
      <Nav currentView={mainView} onNavigate={handleNav} />
      <footer className="text-center p-4 pb-24 text-xs text-gray-500">
        <p>Sistema de Gestión Apícola con IA - Creado para aprender React y TypeScript</p>
      </footer>
      {toastMessage && <Toast message={toastMessage} onClose={() => setToastMessage('')} />}
    </div>
  );
}

export default App;