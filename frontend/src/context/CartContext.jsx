import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { cartApi, zoneApi } from '../api/client';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);
const GUEST_CART_KEY = 'fc_guest_cart';

function computeGuestSummary(rawItems) {
  const items = rawItems.map((it) => {
    const p = it.product;
    const qty = it.quantity;
    const lineTotal = Number(p.sellingPrice) * qty;
    return {
      id: p.id,
      productId: p.id,
      productName: p.name,
      productSlug: p.slug,
      categoryName: p.categoryName,
      imageUrl: p.imageUrl,
      weightLabel: p.weightLabel,
      piecesCount: p.piecesCount,
      servesCount: p.servesCount,
      unitMrp: Number(p.mrp),
      unitPrice: Number(p.sellingPrice),
      discountPercent: p.discountPercent,
      quantity: qty,
      lineTotal,
      stockQuantity: p.stockQuantity,
      expressDelivery: p.expressDelivery,
      deliverySlotLabel: p.deliverySlotLabel
    };
  });

  const totalItems = items.reduce((s, i) => s + i.quantity, 0);
  const subtotalMrp = items.reduce((s, i) => s + i.unitMrp * i.quantity, 0);
  const subtotalSelling = items.reduce((s, i) => s + i.lineTotal, 0);
  const itemDiscountSavings = Math.max(0, subtotalMrp - subtotalSelling);
  const freeDeliveryThreshold = 499;
  const deliveryFee = subtotalSelling === 0 || subtotalSelling >= freeDeliveryThreshold ? 0 : 39;
  const packagingFee = subtotalSelling === 0 ? 0 : 10;
  const amountForFreeDelivery = Math.max(0, freeDeliveryThreshold - subtotalSelling);
  const grandTotal = subtotalSelling + deliveryFee + packagingFee;

  return {
    items,
    totalItems,
    subtotalMrp,
    itemDiscountSavings,
    subtotalSelling,
    deliveryFee,
    packagingFee,
    freeDeliveryThreshold,
    amountForFreeDelivery,
    grandTotal
  };
}

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem(GUEST_CART_KEY);
      return computeGuestSummary(saved ? JSON.parse(saved) : []);
    } catch {
      return computeGuestSummary([]);
    }
  });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  }, []);

  const refreshServerCart = useCallback(async () => {
    const summary = await cartApi.getCart();
    setCart(summary);
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      try {
        const saved = localStorage.getItem(GUEST_CART_KEY);
        setCart(computeGuestSummary(saved ? JSON.parse(saved) : []));
      } catch {
        setCart(computeGuestSummary([]));
      }
      return;
    }

    const syncAndLoad = async () => {
      try {
        const raw = localStorage.getItem(GUEST_CART_KEY);
        const guest = raw ? JSON.parse(raw) : [];
        if (guest.length > 0) {
          const synced = await cartApi.syncCart(
            guest.map((g) => ({ productId: g.product.id, quantity: g.quantity }))
          );
          localStorage.removeItem(GUEST_CART_KEY);
          setCart(synced);
        } else {
          await refreshServerCart();
        }
      } catch {
        await refreshServerCart().catch(() => {});
      }
    };
    syncAndLoad();
  }, [isAuthenticated, refreshServerCart]);

  useEffect(() => {
    if (!appliedCoupon) return;
    if (cart.subtotalSelling <= 0) {
      setAppliedCoupon(null);
      return;
    }
    zoneApi.validateCoupon(appliedCoupon.code, cart.subtotalSelling).then((res) => {
      if (res.valid) setAppliedCoupon(res);
      else setAppliedCoupon(null);
    }).catch(() => {});
  }, [cart.subtotalSelling]);

  const getQty = (productId) => {
    const found = cart.items.find((i) => i.productId === productId);
    return found ? found.quantity : 0;
  };

  const setProductQuantity = async (product, nextQty) => {
    if (isAuthenticated) {
      const updated = await cartApi.updateItem(product.id, Math.max(0, nextQty));
      setCart(updated);
      if (nextQty === 1 && getQty(product.id) === 0) {
        showToast(`${product.name} added to basket`);
      }
      return;
    }

    const raw = localStorage.getItem(GUEST_CART_KEY);
    let guest = raw ? JSON.parse(raw) : [];
    const idx = guest.findIndex((g) => g.product.id === product.id);
    if (nextQty <= 0) {
      guest = guest.filter((g) => g.product.id !== product.id);
    } else if (idx >= 0) {
      guest[idx].quantity = Math.min(nextQty, product.stockQuantity || 99);
    } else {
      guest.push({ product, quantity: 1 });
      showToast(`${product.name} added to basket`);
    }
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(guest));
    setCart(computeGuestSummary(guest));
  };

  const clearCart = async () => {
    if (isAuthenticated) {
      const updated = await cartApi.clearCart();
      setCart(updated);
    } else {
      localStorage.removeItem(GUEST_CART_KEY);
      setCart(computeGuestSummary([]));
    }
    setAppliedCoupon(null);
  };

  const applyCoupon = async (code) => {
    const res = await zoneApi.validateCoupon(code, cart.subtotalSelling);
    if (res.valid) {
      setAppliedCoupon(res);
      showToast(res.message);
    } else {
      setAppliedCoupon(null);
    }
    return res;
  };

  const removeCoupon = () => setAppliedCoupon(null);

  return (
    <CartContext.Provider
      value={{
        cart,
        drawerOpen,
        setDrawerOpen,
        getQty,
        setProductQuantity,
        clearCart,
        refreshServerCart,
        appliedCoupon,
        applyCoupon,
        removeCoupon,
        toast,
        showToast
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
