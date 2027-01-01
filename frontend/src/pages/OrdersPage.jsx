import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Package, RefreshCw, Snowflake, Truck, XCircle } from 'lucide-react';
import { orderApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import ProductImage from '../components/ProductImage';

const TRACK_STEPS = [
  { key: 'CONFIRMED', label: 'Order Confirmed' },
  { key: 'FRESHLY_CUT_PACKED', label: 'Freshly Cut & Packed' },
  { key: 'CHILLED_DISPATCH', label: 'Chilled Hub Dispatch' },
  { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery' },
  { key: 'DELIVERED', label: 'Delivered' }
];

export default function OrdersPage() {
  const [searchParams] = useSearchParams();
  const placedOrderNumber = searchParams.get('placed');
  const { isAuthenticated, setAuthModalOpen } = useAuth();
  const { showToast } = useCart();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadOrders = () => {
    if (!isAuthenticated) return;
    setLoading(true);
    orderApi
      .list()
      .then(setOrders)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrders();
  }, [isAuthenticated]);

  const handleCancel = async (orderNumber) => {
    try {
      const updated = await orderApi.cancel(orderNumber);
      setOrders((prev) => prev.map((o) => (o.orderNumber === orderNumber ? updated : o)));
      showToast(`Order ${orderNumber} cancelled`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Cannot cancel this order');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <Package className="mx-auto h-12 w-12 text-brand-600 mb-3" />
        <h2 className="text-xl font-extrabold text-slate-900">Sign in to view your orders</h2>
        <p className="mt-1 text-sm text-slate-500">
          Track live 0°C–4°C cold-chain deliveries and reorder your favorite cuts.
        </p>
        <button
          type="button"
          onClick={() => setAuthModalOpen(true)}
          className="mt-5 rounded-xl bg-brand-600 px-6 py-3 text-sm font-extrabold text-white"
        >
          Sign In
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8 pb-24 md:pb-12">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">My Orders</h1>
          <p className="text-xs text-slate-500">Track fresh meat prep &amp; doorstep delivery</p>
        </div>
        <button
          type="button"
          onClick={loadOrders}
          className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Refresh
        </button>
      </div>

      {placedOrderNumber && (
        <div className="mb-6 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900">
          <CheckCircle2 className="h-6 w-6 text-emerald-600 shrink-0" />
          <div>
            <p className="text-sm font-extrabold">
              Order {placedOrderNumber} confirmed!
            </p>
            <p className="text-xs text-emerald-700">
              Our master butchers are preparing your fresh cuts in a 0°C–4°C facility.
            </p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div key={n} className="h-52 rounded-3xl bg-slate-200/70 animate-pulse" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center">
          <Package className="mx-auto h-10 w-10 text-slate-300 mb-3" />
          <h3 className="text-base font-bold text-slate-900">No orders yet</h3>
          <p className="mt-1 text-xs text-slate-500">
            Place your first order for farm-fresh chicken, mutton, or seafood.
          </p>
          <Link
            to="/catalog"
            className="mt-4 inline-block rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-extrabold text-white"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => {
            const activeIndex = TRACK_STEPS.findIndex((s) => s.key === order.status);
            const isCancelled = order.status === 'CANCELLED';

            return (
              <div
                key={order.id}
                className="rounded-3xl border border-slate-200 bg-white p-4 sm:p-6 shadow-card space-y-4"
              >
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm sm:text-base font-extrabold text-slate-900">
                        {order.orderNumber}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                          isCancelled
                            ? 'bg-rose-100 text-rose-700'
                            : order.status === 'DELIVERED'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {order.status.replaceAll('_', ' ')}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Slot: {order.deliverySlot} • {order.paymentMethod} ({order.paymentStatus})
                    </p>
                  </div>

                  <div className="text-right">
                    <div className="text-base font-extrabold text-slate-900">
                      ₹{Number(order.totalAmount).toFixed(0)}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {new Date(order.createdAt).toLocaleString()}
                    </div>
                  </div>
                </div>

                {/* Live 5-Step Cold Chain Tracker */}
                {!isCancelled ? (
                  <div className="grid grid-cols-5 gap-1 sm:gap-2 py-2">
                    {TRACK_STEPS.map((step, idx) => {
                      const done = idx <= activeIndex;
                      return (
                        <div key={step.key} className="text-center">
                          <div className="relative flex items-center justify-center">
                            <div
                              className={`h-2.5 w-full rounded-full ${
                                done ? 'bg-emerald-500' : 'bg-slate-200'
                              }`}
                            />
                          </div>
                          <span
                            className={`mt-1.5 block text-[9px] sm:text-[11px] font-bold leading-tight ${
                              done ? 'text-emerald-700' : 'text-slate-400'
                            }`}
                          >
                            {step.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex items-center gap-2 rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                    <XCircle className="h-4 w-4" /> This order was cancelled.
                  </div>
                )}

                {/* Items */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 rounded-2xl bg-slate-50 p-2.5 border border-slate-100"
                    >
                      <ProductImage
                        src={item.productImageUrl}
                        alt={item.productName}
                        className="h-12 w-12 rounded-xl object-cover shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-bold text-slate-900">
                          {item.productName}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {item.weightLabel} × {item.quantity}
                        </p>
                      </div>
                      <span className="text-xs font-extrabold text-slate-900">
                        ₹{Number(item.lineTotal).toFixed(0)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Footer */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <Truck className="h-4 w-4 text-brand-600" />
                    <span>
                      Delivering to <strong>{order.shippingName}</strong>, {order.shippingCity} -{' '}
                      {order.shippingPincode}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1 text-sky-700 font-semibold">
                      <Snowflake className="h-3.5 w-3.5" /> 0°C–4°C Chilled
                    </span>
                    {['CONFIRMED', 'FRESHLY_CUT_PACKED'].includes(order.status) && (
                      <button
                        type="button"
                        onClick={() => handleCancel(order.orderNumber)}
                        className="rounded-lg border border-rose-200 px-3 py-1 font-bold text-rose-600 hover:bg-rose-50"
                      >
                        Cancel Order
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
