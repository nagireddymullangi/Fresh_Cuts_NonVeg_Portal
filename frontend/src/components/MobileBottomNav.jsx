import { NavLink } from 'react-router-dom';
import { Home, LayoutGrid, Package, ShoppingBag, User, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function MobileBottomNav() {
  const { isAuthenticated, isAdmin, setAuthModalOpen } = useAuth();
  const { cart, setDrawerOpen } = useCart();

  const itemClass = ({ isActive }) =>
    `flex flex-col items-center justify-center gap-0.5 py-1.5 text-[11px] font-semibold transition ${
      isActive ? 'text-brand-600' : 'text-slate-500'
    }`;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden">
      <div className="grid grid-cols-5 items-center px-1 pb-safe">
        <NavLink to="/" className={itemClass} end>
          <Home className="h-5 w-5" />
          <span>Home</span>
        </NavLink>

        <NavLink to="/catalog" className={itemClass}>
          <LayoutGrid className="h-5 w-5" />
          <span>Menu</span>
        </NavLink>

        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="relative flex flex-col items-center justify-center gap-0.5 py-1.5 text-[11px] font-semibold text-slate-600"
        >
          <div className="relative">
            <ShoppingBag className="h-5 w-5 text-brand-600" />
            {cart.totalItems > 0 && (
              <span className="absolute -right-2 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-600 px-1 text-[10px] font-extrabold text-white">
                {cart.totalItems}
              </span>
            )}
          </div>
          <span>Basket</span>
        </button>

        <NavLink to="/orders" className={itemClass}>
          <Package className="h-5 w-5" />
          <span>Orders</span>
        </NavLink>

        {isAdmin ? (
          <NavLink to="/admin" className={itemClass}>
            <ShieldCheck className="h-5 w-5 text-amber-600" />
            <span>Admin</span>
          </NavLink>
        ) : isAuthenticated ? (
          <NavLink to="/orders" className={itemClass}>
            <User className="h-5 w-5 text-brand-600" />
            <span>Account</span>
          </NavLink>
        ) : (
          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className="flex flex-col items-center justify-center gap-0.5 py-1.5 text-[11px] font-semibold text-slate-500"
          >
            <User className="h-5 w-5" />
            <span>Login</span>
          </button>
        )}
      </div>
    </nav>
  );
}
