import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  CheckCircle2,
  Clock,
  CreditCard,
  MapPin,
  Plus,
  ShieldCheck,
  Smartphone,
  Timer,
  Wallet
} from 'lucide-react';
import { addressApi, orderApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useLocationZone } from '../context/LocationContext';

const PAYMENT_GROUPS = [
  {
    group: 'UPI & Instant Pay',
    options: [
      { id: 'UPI', label: 'UPI (Google Pay, PhonePe, Paytm, BHIM)', icon: Smartphone }
    ]
  },
  {
    group: 'Credit & Debit Cards',
    options: [
      { id: 'CARD', label: 'Visa / Mastercard / RuPay / Amex / Diners Club', icon: CreditCard }
    ]
  },
  {
    group: 'Net Banking',
    options: [
      { id: 'NET_BANKING', label: 'Net Banking (HDFC, ICICI, SBI, Axis, Kotak)', icon: Building2 }
    ]
  },
  {
    group: 'Wallets & Meal Cards',
    options: [
      { id: 'PAYTM', label: 'Paytm Wallet', icon: Wallet },
      { id: 'AMAZON_PAY', label: 'Amazon Pay Wallet', icon: Wallet },
      { id: 'CRED_PAY', label: 'CRED Pay', icon: Wallet },
      { id: 'PLUXEE', label: 'Pluxee (Sodexo)', icon: Wallet },
      { id: 'LICIOUS_CASH', label: 'FreshCuts Cash / Cash+', icon: Wallet }
    ]
  },
  {
    group: 'Pay Later (BNPL)',
    options: [
      { id: 'SIMPL', label: 'Simpl — Pay in 1 Tap', icon: Timer },
      { id: 'LAZYPAY', label: 'LazyPay', icon: Timer }
    ]
  },
  {
    group: 'Pay on Delivery',
    options: [
      { id: 'COD', label: 'Cash / UPI on Delivery', icon: ShieldCheck }
    ]
  }
];

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { user, isAuthenticated, setAuthModalOpen } = useAuth();
  const { cart, appliedCoupon, refreshServerCart, showToast } = useCart();
  const { zone, pincode } = useLocationZone();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [showNewAddress, setShowNewAddress] = useState(false);
  const [newAddr, setNewAddr] = useState({
    label: 'HOME',
    recipientName: user?.fullName || '',
    phone: user?.phone || '',
    addressLine1: '',
    addressLine2: '',
    landmark: '',
    city: zone?.city || 'Bengaluru',
    state: 'Karnataka',
    pincode: pincode || '560001',
    isDefault: true
  });

  const slots = zone?.availableSlots?.length
    ? zone.availableSlots
    : ['Express in 30 mins', 'Today, 5 PM – 7 PM', 'Today, 7 PM – 9 PM', 'Tomorrow, 6 AM – 8 AM'];
  const [deliverySlot, setDeliverySlot] = useState(slots[0]);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [notes, setNotes] = useState('');
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthenticated) return;
    addressApi.list().then((list) => {
      setAddresses(list);
      if (list.length > 0) {
        const def = list.find((a) => a.isDefault) || list[0];
        setSelectedAddressId(def.id);
      } else {
        setShowNewAddress(true);
      }
    }).catch(() => {});
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h2 className="text-xl font-extrabold text-slate-900">Sign in to complete checkout</h2>
        <p className="mt-1 text-sm text-slate-500">
          Your basket items are safely saved and will sync automatically.
        </p>
        <button
          type="button"
          onClick={() => setAuthModalOpen(true)}
          className="mt-5 rounded-xl bg-brand-600 px-6 py-3 text-sm font-extrabold text-white"
        >
          Login / Sign Up
        </button>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h2 className="text-xl font-extrabold text-slate-900">Your basket is empty</h2>
        <button
          type="button"
          onClick={() => navigate('/catalog')}
          className="mt-4 rounded-xl bg-brand-600 px-6 py-3 text-sm font-extrabold text-white"
        >
          Browse Fresh Cuts
        </button>
      </div>
    );
  }

  const couponDiscount = appliedCoupon ? Number(appliedCoupon.discountAmount) : 0;
  const finalPayable = Math.max(0, Number(cart.grandTotal) - couponDiscount);

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    try {
      const saved = await addressApi.create(newAddr);
      setAddresses((prev) => [saved, ...prev]);
      setSelectedAddressId(saved.id);
      setShowNewAddress(false);
      showToast('Delivery address saved');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save address');
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      setError('Please select or save a delivery address');
      return;
    }
    setError('');
    setPlacing(true);
    try {
      const order = await orderApi.placeOrder({
        addressId: selectedAddressId,
        deliverySlot,
        paymentMethod,
        couponCode: appliedCoupon?.code || null,
        notes
      });
      await refreshServerCart();
      showToast(`Order ${order.orderNumber} confirmed!`);
      navigate(`/orders?placed=${order.orderNumber}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not place order');
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 pb-24 md:pb-12">
      <h1 className="text-2xl font-extrabold text-slate-900 mb-6">Checkout</h1>

      {error && (
        <div className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-5">
          {/* 1. Delivery Address */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-card">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-brand-600" />
                <h2 className="text-base font-extrabold text-slate-900">1. Delivery Address</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowNewAddress((s) => !s)}
                className="flex items-center gap-1 rounded-xl border border-brand-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-brand-700"
              >
                <Plus className="h-3.5 w-3.5" /> {showNewAddress ? 'Cancel' : 'Add New'}
              </button>
            </div>

            {showNewAddress && (
              <form onSubmit={handleSaveAddress} className="mb-4 grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl bg-slate-50 p-4 border border-slate-200">
                <select
                  value={newAddr.label}
                  onChange={(e) => setNewAddr((a) => ({ ...a, label: e.target.value }))}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold"
                >
                  <option value="HOME">Home</option>
                  <option value="WORK">Work</option>
                  <option value="OTHER">Other</option>
                </select>
                <input
                  required
                  placeholder="Recipient Full Name"
                  value={newAddr.recipientName}
                  onChange={(e) => setNewAddr((a) => ({ ...a, recipientName: e.target.value }))}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                />
                <input
                  required
                  placeholder="Mobile Number"
                  value={newAddr.phone}
                  onChange={(e) => setNewAddr((a) => ({ ...a, phone: e.target.value }))}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                />
                <input
                  required
                  placeholder="Pincode"
                  value={newAddr.pincode}
                  onChange={(e) => setNewAddr((a) => ({ ...a, pincode: e.target.value }))}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                />
                <input
                  required
                  placeholder="Flat / House No / Building"
                  value={newAddr.addressLine1}
                  onChange={(e) => setNewAddr((a) => ({ ...a, addressLine1: e.target.value }))}
                  className="sm:col-span-2 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                />
                <input
                  placeholder="Street / Area"
                  value={newAddr.addressLine2}
                  onChange={(e) => setNewAddr((a) => ({ ...a, addressLine2: e.target.value }))}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                />
                <input
                  placeholder="Landmark (Optional)"
                  value={newAddr.landmark}
                  onChange={(e) => setNewAddr((a) => ({ ...a, landmark: e.target.value }))}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                />
                <input
                  required
                  placeholder="City"
                  value={newAddr.city}
                  onChange={(e) => setNewAddr((a) => ({ ...a, city: e.target.value }))}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                />
                <input
                  required
                  placeholder="State"
                  value={newAddr.state}
                  onChange={(e) => setNewAddr((a) => ({ ...a, state: e.target.value }))}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="sm:col-span-2 rounded-xl bg-slate-900 py-2.5 text-xs font-extrabold text-white"
                >
                  Save &amp; Use Address
                </button>
              </form>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {addresses.map((addr) => (
                <button
                  key={addr.id}
                  type="button"
                  onClick={() => setSelectedAddressId(addr.id)}
                  className={`rounded-2xl border p-3.5 text-left transition ${
                    selectedAddressId === addr.id
                      ? 'border-brand-600 bg-rose-50/50 ring-2 ring-brand-100'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded-md bg-slate-900 px-2 py-0.5 text-[10px] font-extrabold text-white">
                      {addr.label}
                    </span>
                    {selectedAddressId === addr.id && (
                      <CheckCircle2 className="h-4 w-4 text-brand-600" />
                    )}
                  </div>
                  <p className="mt-2 text-sm font-bold text-slate-900">{addr.recipientName}</p>
                  <p className="mt-0.5 text-xs text-slate-600">
                    {addr.addressLine1}
                    {addr.addressLine2 ? `, ${addr.addressLine2}` : ''}
                  </p>
                  <p className="text-xs text-slate-500">
                    {addr.city}, {addr.state} - {addr.pincode} • {addr.phone}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* 2. Delivery Slot */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-card">
            <div className="flex items-center gap-2 mb-3">
              <Clock className="h-5 w-5 text-brand-600" />
              <h2 className="text-base font-extrabold text-slate-900">2. Choose Delivery Slot</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {slots.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setDeliverySlot(slot)}
                  className={`rounded-xl border px-3.5 py-2.5 text-left text-xs font-bold transition ${
                    deliverySlot === slot
                      ? 'border-brand-600 bg-rose-50 text-brand-700'
                      : 'border-slate-200 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
            <input
              type="text"
              placeholder="Any cutting or delivery instructions (e.g., Leave at security gate)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="mt-3 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs focus:border-brand-600 focus:outline-none"
            />
          </div>

          {/* 3. All Licious Payment Methods */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-card space-y-4">
            <h2 className="text-base font-extrabold text-slate-900">3. Payment Methods</h2>
            {PAYMENT_GROUPS.map((grp) => (
              <div key={grp.group}>
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                  {grp.group}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {grp.options.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPaymentMethod(opt.id)}
                      className={`flex items-center gap-2.5 rounded-xl border p-3 text-left transition ${
                        paymentMethod === opt.id
                          ? 'border-brand-600 bg-rose-50 text-brand-700 ring-1 ring-brand-200'
                          : 'border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <opt.icon className="h-4 w-4 shrink-0" />
                      <span className="text-xs font-bold">{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Summary */}
        <div className="lg:col-span-4">
          <div className="sticky top-28 rounded-3xl border border-slate-200 bg-white p-5 shadow-card space-y-4">
            <h3 className="text-base font-extrabold text-slate-900">
              Order Summary ({cart.totalItems} items)
            </h3>

            <div className="max-h-48 overflow-y-auto space-y-2.5 pr-1">
              {cart.items.map((it) => (
                <div key={it.productId} className="flex justify-between text-xs gap-2">
                  <span className="text-slate-700">
                    {it.quantity}× {it.productName} ({it.weightLabel})
                  </span>
                  <span className="font-bold text-slate-900 shrink-0">
                    ₹{Number(it.lineTotal).toFixed(0)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-200 pt-3 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>₹{Number(cart.subtotalSelling).toFixed(0)}</span>
              </div>
              {couponDiscount > 0 && (
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span>Coupon ({appliedCoupon.code})</span>
                  <span>-₹{couponDiscount.toFixed(0)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Cold-Chain Packaging</span>
                <span>₹{Number(cart.packagingFee).toFixed(0)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Delivery</span>
                <span>{Number(cart.deliveryFee) === 0 ? 'FREE' : `₹${cart.deliveryFee}`}</span>
              </div>
              <div className="border-t border-slate-200 pt-2 flex justify-between text-base font-extrabold text-slate-900">
                <span>Total Payable</span>
                <span>₹{finalPayable.toFixed(0)}</span>
              </div>
            </div>

            <button
              type="button"
              disabled={placing}
              onClick={handlePlaceOrder}
              className="w-full rounded-2xl bg-brand-600 py-3.5 text-sm font-extrabold text-white shadow-sm hover:bg-brand-700 disabled:opacity-50 transition"
            >
              {placing ? 'Confirming Fresh Order...' : `Place Order • ₹${finalPayable.toFixed(0)}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
