import { useState } from 'react';
import { Product, ContainerType, StockItem, StockCategory } from '../types';
import { Icon } from './Icon';
import { Modal } from './Modal';

// --- SUB-COMPONENTE: FORMULARIO DE PRODUCTO ---
// Extraer el formulario a su propio componente, aunque esté en el mismo archivo,
// ayuda a mantener el código más organizado y a separar responsabilidades.

// Props para el formulario de producto.
interface ProductFormProps {
  onSave: (product: Omit<Product, 'id'> & { id?: string }) => void;
  formId: string;
  stockItems: StockItem[]; // Ítems de stock para vincular
  productToEdit?: Product | null; // El producto a editar, si existe.
}

const ProductForm = ({ onSave, formId, stockItems, productToEdit }: ProductFormProps) => {
  // Estados para cada campo del formulario.
  // Si `productToEdit` existe, usamos sus valores para pre-llenar el formulario.
  const [name, setName] = useState(productToEdit?.name || '');
  const [containerType, setContainerType] = useState<ContainerType>(productToEdit?.containerType || 'PET');
  const [weight, setWeight] = useState(productToEdit?.weight || 500);
  const [wholesalePrice, setWholesalePrice] = useState(productToEdit?.wholesalePrice || 0);
  const [retailPrice, setRetailPrice] = useState(productToEdit?.retailPrice || 0);
  const [stockItemId, setStockItemId] = useState(productToEdit?.stockItemId || ''); // NUEVO

  // Se ejecuta cuando el usuario envía el formulario.
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault(); // Previene que la página se recargue.
    if (name.trim() && weight > 0) {
      // Llamamos a la función `onSave` que nos pasaron desde el padre,
      // enviándole todos los datos del formulario.
      onSave({
        id: productToEdit?.id, // Incluimos el id si estamos editando.
        name,
        containerType,
        weight,
        wholesalePrice: Math.round(wholesalePrice),
        retailPrice: Math.round(retailPrice),
        stockItemId: stockItemId || undefined, // Lo enviamos como undefined si está vacío
      });
    }
  };
  
  // Datos para los menús desplegables y sugerencias.
  const containerTypes: ContainerType[] = ["Vidrio", "PET", "Lata", "Otro"];
  const weightSuggestions = [300, 500, 1000, 5000, 10000];
  const finishedProductStockItems = stockItems.filter(item => item.category === StockCategory.FinishedProduct);

  return (
    <form id={formId} onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Nombre del Producto</label>
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} required className="input-style" placeholder="Ej: Miel de Pradera"/>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de Envase</label>
            <select value={containerType} onChange={(e) => setContainerType(e.target.value as ContainerType)} className="w-full input-style">
                {containerTypes.map(type => <option key={type} value={type}>{type}</option>)}
            </select>
        </div>
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Peso (gramos)</label>
            <input type="number" list="weights" value={weight} onChange={(e) => setWeight(Number(e.target.value))} required className="w-full input-style"/>
            {/* datalist proporciona sugerencias autocompletables al campo de input */}
            <datalist id="weights">
                {weightSuggestions.map(w => <option key={w} value={w} />)}
            </datalist>
        </div>
      </div>
       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Precio por Mayor ($)</label>
            <input type="number" step="1" value={wholesalePrice} onChange={(e) => setWholesalePrice(Number(e.target.value))} required className="w-full input-style"/>
        </div>
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Precio por Menor ($)</label>
            <input type="number" step="1" value={retailPrice} onChange={(e) => setRetailPrice(Number(e.target.value))} required className="w-full input-style"/>
        </div>
       </div>

      {/* NUEVO: Selector para vincular con ítem de stock */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Vincular con Ítem de Stock (Opcional)</label>
        <select value={stockItemId} onChange={e => setStockItemId(e.target.value)} className="w-full input-style">
            <option value="">No vincular</option>
            {finishedProductStockItems.map(item => (
                <option key={item.id} value={item.id}>{item.name}</option>
            ))}
        </select>
        <p className="text-xs text-gray-500 mt-1">Vincula este producto para descontar stock automáticamente en cada venta.</p>
      </div>


      {/* Es una técnica para añadir estilos pequeños sin crear un archivo CSS. */}
      <style>{`.input-style { border: 1px solid #d1d5db; border-radius: 0.375rem; padding: 0.5rem 0.75rem; width: 100%; } .input-style:focus { outline: 2px solid #f59e0b; border-color: #f59e0b; }`}</style>
    </form>
  );
};


// --- COMPONENTE PRINCIPAL: LISTA DE PRODUCTOS ---

interface ProductListProps {
  products: Product[];
  stockItems: StockItem[]; // Se necesita para pasarlo al formulario
  onAddProduct: (productData: Omit<Product, 'id'>) => void;
  onUpdateProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
}

export const ProductList = ({ products, stockItems, onAddProduct, onUpdateProduct, onDeleteProduct }: ProductListProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState<Product | null>(null);
  const formId = "product-form";

  const handleOpenModal = (product: Product | null = null) => {
    setProductToEdit(product);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setProductToEdit(null);
    setIsModalOpen(false);
  };

  const handleSaveProduct = (productData: Omit<Product, 'id'> & { id?: string }) => {
    // Si el producto tiene un ID, significa que estamos editando.
    if (productData.id) {
      onUpdateProduct(productData as Product);
    } else { // Si no, estamos creando uno nuevo.
      onAddProduct(productData);
    }
    handleCloseModal();
  };
  
  const getStockItemName = (stockItemId?: string) => {
    if (!stockItemId) return 'No vinculado';
    const item = stockItems.find(i => i.id === stockItemId);
    return item ? item.name : 'Ítem no encontrado';
  };

  return (
    // `pb-20` deja espacio en la parte inferior para la barra de navegación.
    <div className="p-4 md:p-6 pb-20">
      <header className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800 flex items-center">
          <Icon name="package" className="w-8 h-8 mr-3 text-amber-500" />
          Mis Productos
        </h1>
        <button onClick={() => handleOpenModal()} className="bg-amber-500 hover:bg-amber-600 text-white font-bold py-2 px-4 rounded-lg flex items-center shadow-md">
          <Icon name="plus" className="w-5 h-5 mr-2" />
          Nuevo Producto
        </button>
      </header>

      {products.length === 0 ? (
        <div className="text-center py-16 px-6 bg-white rounded-lg shadow-md">
            <Icon name="package" className="mx-auto w-16 h-16 text-gray-300 mb-4" />
            <h3 className="text-xl font-semibold text-gray-700">No tienes productos</h3>
            <p className="text-gray-500 mt-2">Añade productos para gestionar tu inventario y ventas.</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-600">
                <thead className="text-xs text-gray-700 uppercase bg-gray-100">
                    <tr>
                        <th scope="col" className="px-6 py-3">Producto</th>
                        <th scope="col" className="px-6 py-3">Precios</th>
                        <th scope="col" className="px-6 py-3">Stock Vinculado</th>
                        <th scope="col" className="px-6 py-3 text-right">Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    {products.map((product) => (
                        <tr key={product.id} className="bg-white border-b hover:bg-gray-50">
                            <th scope="row" className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">
                                {product.name}
                                <span className="block text-xs font-normal text-gray-500">{product.containerType} - {product.weight}g</span>
                            </th>
                            <td className="px-6 py-4">
                                <div className="flex flex-col text-xs">
                                    <span className="font-semibold">Mayor:</span> ${product.wholesalePrice.toLocaleString('es-AR')}
                                    <span className="font-semibold mt-1">Menor:</span> ${product.retailPrice.toLocaleString('es-AR')}
                                </div>
                            </td>
                            <td className="px-6 py-4">
                                <span className={`text-xs px-2 py-1 rounded-full ${product.stockItemId ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'}`}>
                                  {getStockItemName(product.stockItemId)}
                                </span>
                            </td>
                            <td className="px-6 py-4 text-right">
                                <button onClick={() => handleOpenModal(product)} className="p-1 text-blue-600 hover:text-blue-800" aria-label="Editar"><Icon name="edit" className="w-5 h-5"/></button>
                                <button onClick={() => {if(confirm(`¿Seguro que quieres eliminar "${product.name}"?`)) onDeleteProduct(product.id)}} className="p-1 text-red-600 hover:text-red-800" aria-label="Eliminar"><Icon name="trash" className="w-5 h-5"/></button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
      )}

      {/* La modal solo se muestra si isModalOpen es true */}
      {isModalOpen && (
        <Modal 
          isOpen={isModalOpen} 
          onClose={handleCloseModal} 
          title={productToEdit ? 'Editar Producto' : 'Añadir Nuevo Producto'}
          footer={
            <div className="flex justify-end gap-3">
              <button type="button" onClick={handleCloseModal} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors">Cancelar</button>
              <button type="submit" form={formId} className="px-6 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-lg transition-colors">Guardar</button>
            </div>
          }
        >
          <ProductForm 
            onSave={handleSaveProduct}
            formId={formId}
            productToEdit={productToEdit}
            stockItems={stockItems}
          />
        </Modal>
      )}
    </div>
  );
};