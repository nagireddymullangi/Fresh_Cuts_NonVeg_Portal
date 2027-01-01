import { useEffect, useState } from 'react';
import { Package, Plus, ShieldCheck, ShoppingBag, Tag, X } from 'lucide-react';
import { adminApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const ORDER_STATUSES = [
  'CONFIRMED',
  'FRESHLY_CUT_PACKED',
  'CHILLED_DISPATCH',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED'
];

const EMPTY_PRODUCT = {
  sku: '',
  name: '',
  slug: '',
  subtitle: '',
  categoryId: '',
  subcategory: '',
  description: '',
  cutDescription: '',
  sourcingInfo: 'Antibiotic-residue free, 150+ quality checks.',
  storageInstructions: 'Store at 0°C – 4°C. Consume within 48 hours.',
  cookingTips: '',
  ingredients: '100% Fresh Meat',
  grossWeightGrams: 600,
  netWeightGrams: 500,
  weightLabel: '500 g',
  piecesCount: '10–14 Pieces',
  servesCount: 'Serves 3–4',
  boneType: 'BONE_IN',
  cutType: 'Curry Cut',
  spiceLevel: 'NONE',
  prepTimeMinutes: 0,
  mrp: 299,
  sellingPrice: 249,
  deliveryEtaMinutes: 30,
  expressDelivery: true,
  isBestSeller: false,
  isTrending: false,
  isNewArrival: true,
  stockQuantity: 100,
  active: true,
  caloriesPer100g: 145,
  proteinGrams: 20.5,
  fatGrams: 6.2,
  carbsGrams: 0.0,
  imageUrl: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?auto=format&fit=crop&w=900&q=80'
};

export default function AdminPage() {
  const { isAdmin } = useAuth();
  const { showToast } = useCart();

  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PRODUCT);

  useEffect(() => {
    if (!isAdmin) return;
    Promise.all([adminApi.getOrders(), adminApi.getProducts(), adminApi.getCategories()])
      .then(([o, p, c]) => {
        setOrders(o);
        setProducts(p);
        setCategories(c);
      })
      .catch(() => {});
  }, [isAdmin]);

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <ShieldCheck className="mx-auto h-12 w-12 text-amber-500 mb-3" />
        <h2 className="text-xl font-extrabold text-slate-900">Admin Access Required</h2>
        <p className="mt-1 text-sm text-slate-500">
          Use the Admin Demo login from the Login popup to manage catalog, stock, and live orders.
        </p>
      </div>
    );
  }

  const updateStatus = async (orderId, nextStatus) => {
    try {
      const updated = await adminApi.updateOrderStatus(orderId, nextStatus);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      showToast(`Order ${updated.orderNumber} updated to ${nextStatus}`);
    } catch {
      showToast('Failed to update order status');
    }
  };

  const openNewProduct = () => {
    setEditingId(null);
    setForm({ ...EMPTY_PRODUCT, categoryId: categories[0]?.id || 1 });
    setModalOpen(true);
  };

  const openEditProduct = (p) => {
    setEditingId(p.id);
    setForm({
      sku: p.sku,
      name: p.name,
      slug: p.slug,
      subtitle: p.subtitle || '',
      categoryId: p.categoryId,
      subcategory: p.subcategory,
      description: p.description || '',
      cutDescription: p.cutDescription || '',
      sourcingInfo: p.sourcingInfo || '',
      storageInstructions: p.storageInstructions || '',
      cookingTips: p.cookingTips || '',
      ingredients: p.ingredients || '',
      grossWeightGrams: p.grossWeightGrams,
      netWeightGrams: p.netWeightGrams,
      weightLabel: p.weightLabel,
      piecesCount: p.piecesCount,
      servesCount: p.servesCount,
      boneType: p.boneType,
      cutType: p.cutType,
      spiceLevel: p.spiceLevel,
      prepTimeMinutes: p.prepTimeMinutes,
      mrp: p.mrp,
      sellingPrice: p.sellingPrice,
      deliveryEtaMinutes: p.deliveryEtaMinutes,
      expressDelivery: p.expressDelivery,
      isBestSeller: p.isBestSeller,
      isTrending: p.isTrending,
      isNewArrival: p.isNewArrival,
      stockQuantity: p.stockQuantity,
      active: p.active,
      caloriesPer100g: p.nutrition?.caloriesPer100g ?? 150,
      proteinGrams: p.nutrition?.proteinGrams ?? 20,
      fatGrams: p.nutrition?.fatGrams ?? 5,
      carbsGrams: p.nutrition?.carbsGrams ?? 0,
      imageUrl: p.imageUrl
    });
    setModalOpen(true);
  };

  const saveProduct = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        categoryId: Number(form.categoryId),
        grossWeightGrams: Number(form.grossWeightGrams),
        netWeightGrams: Number(form.netWeightGrams),
        prepTimeMinutes: Number(form.prepTimeMinutes),
        mrp: Number(form.mrp),
        sellingPrice: Number(form.sellingPrice),
        deliveryEtaMinutes: Number(form.deliveryEtaMinutes),
        stockQuantity: Number(form.stockQuantity),
        caloriesPer100g: Number(form.caloriesPer100g),
        proteinGrams: Number(form.proteinGrams),
        fatGrams: Number(form.fatGrams),
        carbsGrams: Number(form.carbsGrams)
      };

      const saved = editingId
        ? await adminApi.updateProduct(editingId, payload)
        : await adminApi.createProduct(payload);

      setProducts((prev) =>
        editingId ? prev.map((x) => (x.id === editingId ? saved : x)) : [saved, ...prev]
      );
      setModalOpen(false);
      showToast(`Product "${saved.name}" saved`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Error saving product');
    }
  };

  const totalRevenue = orders
    .filter((o) => o.status !== 'CANCELLED')
    .reduce((sum, o) => sum + Number(o.totalAmount), 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 pb-24 md:pb-12">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Store Manager Console</h1>
          <p className="text-xs text-slate-500">
            Manage live orders, cold-chain dispatch statuses &amp; full meat/seafood catalog
          </p>
        </div>
        <button
          type="button"
          onClick={openNewProduct}
          className="flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-brand-700"
        >
          <Plus className="h-4 w-4" /> Add New Cut / Product
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        {[
          { icon: Package, label: 'Total Orders', val: orders.length },
          { icon: ShoppingBag, label: 'Active Products', val: products.filter((p) => p.active).length },
          { icon: Tag, label: 'Categories', val: categories.length },
          { icon: ShieldCheck, label: 'Gross Revenue', val: `₹${Math.round(totalRevenue)}` }
        ].map((k) => (
          <div key={k.label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
            <k.icon className="h-5 w-5 text-brand-600" />
            <div className="mt-2 text-xl font-extrabold text-slate-900">{k.val}</div>
            <div className="text-xs text-slate-500">{k.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-5">
        {[
          { id: 'orders', label: `Orders (${orders.length})` },
          { id: 'products', label: `Products (${products.length})` },
          { id: 'categories', label: `Categories (${categories.length})` }
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-xl px-4 py-2 text-xs font-extrabold transition ${
              tab === t.id
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Orders Tab */}
      {tab === 'orders' && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-card">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">Order #</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Slot</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-extrabold text-slate-900">{o.orderNumber}</td>
                  <td className="px-4 py-3">
                    <div className="font-bold text-slate-800">{o.shippingName}</div>
                    <div className="text-slate-500">{o.shippingCity} - {o.shippingPincode}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{o.deliverySlot}</td>
                  <td className="px-4 py-3 font-extrabold text-slate-900">₹{Number(o.totalAmount).toFixed(0)}</td>
                  <td className="px-4 py-3">
                    <select
                      value={o.status}
                      onChange={(e) => updateStatus(o.id, e.target.value)}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st.replaceAll('_', ' ')}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                    No customer orders placed yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Products Tab */}
      {tab === 'products' && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-card">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Weight / Pieces</th>
                <th className="px-4 py-3">Price / MRP</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <div className="font-bold text-slate-900">{p.name}</div>
                    <div className="text-[11px] text-slate-400">{p.sku} • {p.cutType}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{p.categoryName} / {p.subcategory}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {p.weightLabel} (Gross {p.grossWeightGrams}g) • {p.piecesCount}
                  </td>
                  <td className="px-4 py-3 font-bold text-slate-900">
                    ₹{p.sellingPrice} <span className="text-slate-400 line-through">₹{p.mrp}</span>
                  </td>
                  <td className="px-4 py-3 font-bold">{p.stockQuantity}</td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => openEditProduct(p)}
                      className="rounded-lg border border-slate-200 px-3 py-1 font-bold text-brand-600 hover:bg-rose-50"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Categories Tab */}
      {tab === 'categories' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((c) => (
            <div key={c.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-slate-900">{c.name}</h3>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold">
                  {c.productCount} products
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">{c.tagline}</p>
              <p className="mt-2 text-[11px] text-slate-400">Slug: {c.slug}</p>
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white p-6 shadow-elevated">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-extrabold text-slate-900">
                {editingId ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full p-1.5 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={saveProduct} className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <input required placeholder="SKU (e.g. FC-CHK-099)" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2" />
              <input required placeholder="Slug (e.g. chicken-wings-cut)" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2" />
              <input required placeholder="Product Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="sm:col-span-2 rounded-xl border border-slate-300 px-3 py-2 font-semibold" />
              <input placeholder="Subtitle" value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} className="sm:col-span-2 rounded-xl border border-slate-300 px-3 py-2" />

              <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2">
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <input required placeholder="Subcategory (e.g. Curry Cuts)" value={form.subcategory} onChange={(e) => setForm({ ...form, subcategory: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2" />

              <input required type="number" placeholder="Gross Weight (g)" value={form.grossWeightGrams} onChange={(e) => setForm({ ...form, grossWeightGrams: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2" />
              <input required type="number" placeholder="Net Weight (g)" value={form.netWeightGrams} onChange={(e) => setForm({ ...form, netWeightGrams: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2" />
              <input required placeholder="Weight Label (e.g. 500 g)" value={form.weightLabel} onChange={(e) => setForm({ ...form, weightLabel: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2" />
              <input required placeholder="Pieces Count (e.g. 12-16 Pieces)" value={form.piecesCount} onChange={(e) => setForm({ ...form, piecesCount: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2" />
              <input required placeholder="Serves (e.g. Serves 3-4)" value={form.servesCount} onChange={(e) => setForm({ ...form, servesCount: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2" />
              <input required placeholder="Cut Type" value={form.cutType} onChange={(e) => setForm({ ...form, cutType: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2" />

              <select value={form.boneType} onChange={(e) => setForm({ ...form, boneType: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2">
                {['BONE_IN', 'BONELESS', 'DEVEINED', 'WHOLE', 'NA'].map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
              <select value={form.spiceLevel} onChange={(e) => setForm({ ...form, spiceLevel: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2">
                {['NONE', 'MILD', 'MEDIUM', 'SPICY'].map((s) => <option key={s} value={s}>{s}</option>)}
              </select>

              <input required type="number" step="0.01" placeholder="MRP (₹)" value={form.mrp} onChange={(e) => setForm({ ...form, mrp: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2" />
              <input required type="number" step="0.01" placeholder="Selling Price (₹)" value={form.sellingPrice} onChange={(e) => setForm({ ...form, sellingPrice: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2" />
              <input required type="number" placeholder="Stock Quantity" value={form.stockQuantity} onChange={(e) => setForm({ ...form, stockQuantity: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2" />
              <input required type="number" placeholder="Delivery ETA (mins)" value={form.deliveryEtaMinutes} onChange={(e) => setForm({ ...form, deliveryEtaMinutes: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2" />

              <input required placeholder="Image URL" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} className="sm:col-span-2 rounded-xl border border-slate-300 px-3 py-2" />
              <textarea rows={2} placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="sm:col-span-2 rounded-xl border border-slate-300 px-3 py-2" />
              <input placeholder="Cooking Tips" value={form.cookingTips} onChange={(e) => setForm({ ...form, cookingTips: e.target.value })} className="sm:col-span-2 rounded-xl border border-slate-300 px-3 py-2" />

              <div className="sm:col-span-2 flex flex-wrap gap-4 py-1">
                <label className="flex items-center gap-1.5 font-semibold"><input type="checkbox" checked={form.isBestSeller} onChange={(e) => setForm({ ...form, isBestSeller: e.target.checked })} /> Bestseller</label>
                <label className="flex items-center gap-1.5 font-semibold"><input type="checkbox" checked={form.isTrending} onChange={(e) => setForm({ ...form, isTrending: e.target.checked })} /> Trending</label>
                <label className="flex items-center gap-1.5 font-semibold"><input type="checkbox" checked={form.expressDelivery} onChange={(e) => setForm({ ...form, expressDelivery: e.target.checked })} /> Express 30m</label>
                <label className="flex items-center gap-1.5 font-semibold"><input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} /> Active</label>
              </div>

              <button type="submit" className="sm:col-span-2 rounded-xl bg-brand-600 py-3 text-sm font-extrabold text-white hover:bg-brand-700">
                Save Product
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
