import type { ComponentProps } from 'react';
import { Icon } from './Icon';

// El tipo para las vistas principales que puede manejar la navegación.
// Esto nos permite asegurar que solo valores válidos pueden ser usados.
export type MainView = 'apiaries' | 'products' | 'sales' | 'clients' | 'gastos' | 'stock' | 'settings';

interface NavProps {
  currentView: MainView;
  onNavigate: (view: MainView) => void;
}

// Este es un componente para la barra de navegación principal de la app.
// Se ubica en la parte inferior para ser fácilmente accesible en móviles.
export const Nav = ({ currentView, onNavigate }: NavProps) => {
  // Array con la configuración de cada botón de la navegación.
  // Esto hace más fácil añadir/quitar botones en el futuro.
  const navItems: { view: MainView, label: string, icon: ComponentProps<typeof Icon>['name'] }[] = [
    { view: 'apiaries', label: 'Apiarios', icon: 'apiary' },
    { view: 'products', label: 'Productos', icon: 'package' },
    { view: 'sales', label: 'Ventas', icon: 'cash' },
    { view: 'clients', label: 'Clientes', icon: 'users' },
    { view: 'gastos', label: 'Gastos', icon: 'truck' },
    { view: 'stock', label: 'Stock', icon: 'boxes' },
    { view: 'settings', label: 'Ajustes', icon: 'settings' },
  ];

  return (
    // `fixed` posiciona la barra de forma fija en la pantalla.
    // `bottom-0 left-0 right-0` la pega al borde inferior.
    // `shadow-[...` crea una sombra sutil en la parte superior.
    // `z-40` asegura que esté por encima del contenido pero debajo de las modales.
    <nav className="fixed bottom-0 left-0 right-0 bg-white shadow-[0_-2px_10px_rgba(0,0,0,0.1)] z-40">
      <div className="flex justify-around max-w-7xl mx-auto">
        {navItems.map(item => {
          // Determinamos si el botón es el que está activo actualmente.
          const isActive = currentView === item.view;
          return (
            <button
              key={item.view}
              onClick={() => onNavigate(item.view)}
              aria-current={isActive ? 'page' : undefined} // Mejora la accesibilidad para lectores de pantalla
              // Las clases CSS cambian según si el botón está activo o no.
              // `flex-1` hace que todos los botones ocupen el mismo ancho.
              className={`flex flex-col items-center justify-center py-2 px-1 text-sm flex-1 transition-colors duration-200 ${
                isActive ? 'text-amber-600' : 'text-gray-500 hover:text-amber-500'
              }`}
            >
              <Icon name={item.icon} className="w-6 h-6 mb-1" />
              <span className={`font-semibold ${isActive ? 'font-bold' : ''}`}>{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};