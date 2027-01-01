import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2, Truck, X } from 'lucide-react';
import { zoneApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import ProductImage from './ProductImage';

export default function CartDrawer() {
  const navigate = useNavigate();
  const { isAuthenticated, setAuthModalOpen } = useAuth();
  const {
    cart,
    drawerOpen,
    setDrawerOpen,
    setProductQuantity,
    clearCart,
    appliedCoupon,
    applyCoupon,
    removeCoupon
  } = useCart();

  const [coupons, setCoupons] = useState([]);
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');

  useEffect(() => {
    if (drawerOpen) {
      zoneApi.listCoupons().then(setCoupons).catch(() => {});
    }
  }, [drawerOpen]);

  if (!drawerOpen) return null;

  const couponDiscount = appliedCoupon ? Number(appliedCoupon.discountAmount) : 0;
  const finalPayable = Math.max(0, Number(cart.grandTotal) - couponDiscount);
  const freeProgress = Math.min(100, (Number(cart.subtotalSelling) / Number(cart.freeDeliveryThreshold || 499)) * 100);

  const handleApplyCoupon = async (codeToTry) => {
    setCouponError('');
    try {
      const res = await applyCoupon(codeToTry || couponInput);
      if (!res.valid) setCouponError(res.message);
      else setCouponInput('');
    } catch {
      setCouponError('Unable to validate coupon');
    }
  };

  const handleProceed = () => {
    setDrawerOpen(false);
    if (!isAuthenticated) {
      setAuthModalOpen(true);
      return;
    }
    navigate('/checkout');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/55 backdrop-blur-sm">
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-elevated">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-4 sm:px-5">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-brand-600" />
            <h2 className="text-base font-extrabold text-slate-900">
              Your Basket ({cart.totalItems})
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {cart.items.length > 0 && (
              <button
                type="button"
                onClick={clearCart}
                className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-slate-500 hover:bg-rose-50 hover:text-rose-600"
              >
                <Trash2 className="h-3.5 w-3.5" /> Clear
              </button>
            )}
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Free Delivery Progress */}
        {cart.items.length > 0 && (
          <div className="bg-emerald-50/70 border-b border-emerald-100 px-4 py-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-900">
              <Truck className="h-4 w-4 text-emerald-600 shrink-0" />
              {Number(cart.amountForFreeDelivery) > 0 ? (
                <span>
                  Add <strong>₹{Math.ceil(cart.amountForFreeDelivery)}</strong> more for{' '}
                  <strong>FREE Delivery</strong>
                </span>
              ) : (
                <span>Yay! You unlocked <strong>FREE Cold-Chain Delivery</strong></span>
              )}
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-emerald-200/70">
              <div
                className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                style={{ width: `${freeProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {cart.items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-50 text-brand-600 mb-3">
                <ShoppingBag className="h-8 w-8" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Your basket is empty</h3>
              <p className="mt-1 max-w-xs text-xs text-slate-500">
                Explore farm-fresh chicken, tender goat cuts, coastal seafood, and 8-min kebabs.
              </p>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  navigate('/catalog');
                }}
                className="mt-5 rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-brand-700"
              >
                Browse Fresh Cuts
              </button>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {cart.items.map((item) => (
                  <div
                    key={item.productId}
                    className="flex gap-3 rounded-2xl border border-slate-200/80 p-3 bg-white"
                  >
                    <ProductImage
                      src={item.imageUrl}
                      alt={item.productName}
                      categoryName={item.categoryName}
                      className="h-16 w-16 shrink-0 rounded-xl object-cover bg-slate-100"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="truncate text-sm font-bold text-slate-900">
                        {item.productName}
                      </h4>
                      <p className="text-[11px] font-medium text-slate-500">
                        {item.weightLabel} • {item.piecesCount}
                      </p>
                      <div className="mt-2 flex items-center justify-between">
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-sm font-extrabold text-slate-900">
                            ₹{Number(item.lineTotal).toFixed(0)}
                          </span>
                          {Number(item.unitMrp) > Number(item.unitPrice) && (
                            <span className="text-[11px] text-slate-400 line-through">
                              ₹{(Number(item.unitMrp) * item.quantity).toFixed(0)}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center rounded-xl border border-brand-200 bg-rose-50/70 text-brand-700">
                          <button
                            type="button"
                            onClick={() =>
                              setProductQuantity(
                                { id: item.productId, name: item.productName, stockQuantity: item.stockQuantity },
                                item.quantity - 1
                              )
                            }
                            className="px-2 py-1 hover:bg-rose-100 rounded-l-xl"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-[22px] text-center text-xs font-extrabold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setProductQuantity(
                                { id: item.productId, name: item.productName, stockQuantity: item.stockQuantity },
                                item.quantity + 1
                              )
                            }
                            className="px-2 py-1 hover:bg-rose-100 rounded-r-xl"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Coupons */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                  <Tag className="h-3.5 w-3.5 text-brand-600" /> Apply Promo Code
                </div>

                {appliedCoupon ? (
                  <div className="flex items-center justify-between rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs">
                    <div>
                      <span className="font-extrabold text-emerald-800">{appliedCoupon.code}</span>
                      <span className="ml-2 text-emerald-700">
                        (-₹{Number(appliedCoupon.discountAmount).toFixed(0)})
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="font-bold text-rose-600 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Enter code (e.g. FIRSTMEAT)"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                        className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold uppercase focus:border-brand-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleApplyCoupon(couponInput)}
                        className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800"
                      >
                        Apply
                      </button>
                    </div>
                    {couponError && <p className="text-[11px] font-medium text-rose-600">{couponError}</p>}
                    {coupons.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {coupons.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => handleApplyCoupon(c.code)}
                            className="rounded-lg border border-dashed border-brand-300 bg-white px-2.5 py-1 text-[11px] font-bold text-brand-700 hover:bg-rose-50"
                          >
                            {c.code}
                          </button>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Bill Summary */}
              <div className="rounded-2xl border border-slate-200 p-3.5 space-y-2 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Item Total (MRP)</span>
                  <span>₹{Number(cart.subtotalMrp).toFixed(0)}</span>
                </div>
                {Number(cart.itemDiscountSavings) > 0 && (
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>Product Savings</span>
                    <span>-₹{Number(cart.itemDiscountSavings).toFixed(0)}</span>
                  </div>
                )}
                {couponDiscount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>Coupon ({appliedCoupon.code})</span>
                    <span>-₹{couponDiscount.toFixed(0)}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <span>Cold-Chain Ice Gel Packaging</span>
                  <span>₹{Number(cart.packagingFee).toFixed(0)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Delivery Fee</span>
                  <span>
                    {Number(cart.deliveryFee) === 0 ? (
                      <span className="font-bold text-emerald-600">FREE</span>
                    ) : (
                      `₹${Number(cart.deliveryFee).toFixed(0)}`
                    )}
                  </span>
                </div>
                <div className="border-t border-slate-200 pt-2 flex justify-between text-sm font-extrabold text-slate-900">
                  <span>To Pay</span>
                  <span>₹{finalPayable.toFixed(0)}</span>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer CTA */}
        {cart.items.length > 0 && (
          <div className="border-t border-slate-200 bg-white p-4">
            <button
              type="button"
              onClick={handleProceed}
              className="flex w-full items-center justify-between rounded-2xl bg-brand-600 px-5 py-3.5 text-white shadow-sm hover:bg-brand-700 transition"
            >
              <div className="text-left">
                <span className="block text-sm font-extrabold">₹{finalPayable.toFixed(0)}</span>
                <span className="block text-[10px] text-rose-100">
                  {isAuthenticated ? 'Proceed to Checkout' : 'Login & Checkout'}
                </span>
              </div>
              <span className="flex items-center gap-1.5 text-sm font-extrabold">
                Continue <ArrowRight className="h-4 w-4" />
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
