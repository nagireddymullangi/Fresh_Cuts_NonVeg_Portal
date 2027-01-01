import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChefHat,
  Clock,
  Flame,
  Info,
  Minus,
  Plus,
  Scale,
  ShieldCheck,
  Snowflake,
  Star,
  Users,
  Utensils,
  X,
  XCircle,
  Zap
} from 'lucide-react';
import { catalogApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import ProductImage from './ProductImage';

export default function ProductDetailModal({ product, onClose }) {
  const { isAuthenticated, setAuthModalOpen } = useAuth();
  const { getQty, setProductQuantity, showToast } = useCart();

  const [reviews, setReviews] = useState([]);
  const [activeTab, setActiveTab] = useState('details');
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!product) return;
    setActiveTab('details');
    catalogApi.getReviews(product.id).then(setReviews).catch(() => setReviews([]));
  }, [product]);

  if (!product) return null;

  const qty = getQty(product.id);
  const wasteSaved = Math.max(0, (product.grossWeightGrams || 0) - (product.netWeightGrams || 0));
  const whatYouGet = product.whatYouGetPoints
    ? product.whatYouGetPoints.split('|').map((s) => s.trim()).filter(Boolean)
    : [];
  const excluded = product.whatIsExcluded
    ? product.whatIsExcluded.split('|').map((s) => s.trim()).filter(Boolean)
    : [];

  const submitReview = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      setAuthModalOpen(true);
      return;
    }
    setSubmitting(true);
    try {
      const created = await catalogApi.addReview(product.id, reviewForm);
      setReviews((prev) => [created, ...prev]);
      setReviewForm({ rating: 5, title: '', comment: '' });
      showToast('Thank you! Your review has been posted.');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not submit review');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/60 backdrop-blur-sm p-0 sm:p-4">
      <div className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl bg-white shadow-elevated">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute right-3.5 top-3.5 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow-md hover:bg-slate-100 transition"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-0 md:gap-6">
            <div className="relative aspect-[4/3] md:aspect-auto md:min-h-[320px] bg-slate-100">
              <ProductImage
                src={product.imageUrl}
                alt={product.name}
                categoryName={product.categoryName}
                className="h-full w-full object-cover"
              />
              <span className="absolute left-4 top-4 flex items-center gap-1 rounded-xl bg-white/95 px-3 py-1 text-[11px] font-extrabold text-emerald-700 shadow">
                <ShieldCheck className="h-3.5 w-3.5" /> Quality Assured
              </span>
              <div className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-xl bg-white/95 px-3 py-1.5 text-xs font-bold text-slate-800 shadow">
                <Zap className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                <span>{product.deliverySlotLabel}</span>
              </div>
            </div>

            <div className="p-4 sm:p-6 flex flex-col">
              {/* Breadcrumb */}
              <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-slate-400">
                <span>Home</span>
                <span>/</span>
                <span className="text-brand-600 font-bold">{product.categoryName}</span>
                <span>/</span>
                <span className="truncate text-slate-600">{product.subcategory}</span>
                <span className="ml-auto flex items-center gap-1 rounded-lg bg-amber-50 px-2 py-0.5 text-amber-800">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {Number(product.rating).toFixed(1)} ({product.reviewCount})
                </span>
              </div>

              <h2 className="mt-2 text-xl sm:text-2xl font-extrabold text-slate-900 leading-tight">
                {product.name}
              </h2>
              <p className="mt-1 text-xs font-bold text-slate-500">
                {product.boneType.replace('_', ' ')} • {product.cutType}
              </p>
              <p className="mt-1.5 text-sm text-slate-600">{product.subtitle}</p>

              {/* Spec Strip */}
              <div className="mt-4 grid grid-cols-3 gap-2">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-center">
                  <Scale className="mx-auto h-4 w-4 text-brand-600" />
                  <div className="mt-1 text-xs font-extrabold text-slate-900">{product.weightLabel}</div>
                  <div className="text-[10px] text-slate-500">Weight</div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-center">
                  <Utensils className="mx-auto h-4 w-4 text-brand-600" />
                  <div className="mt-1 text-xs font-extrabold text-slate-900">{product.piecesCount}</div>
                  <div className="text-[10px] text-slate-500">Pieces</div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-center">
                  <Users className="mx-auto h-4 w-4 text-brand-600" />
                  <div className="mt-1 text-xs font-extrabold text-slate-900">{product.servesCount}</div>
                  <div className="text-[10px] text-slate-500">Serves</div>
                </div>
              </div>

              {/* Net vs Gross Weight Callout */}
              <div className="mt-3 flex items-start gap-2.5 rounded-xl bg-emerald-50/80 border border-emerald-200/80 px-3 py-2.5 text-xs text-emerald-900">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                <div>
                  <span className="font-bold">Net Weight of Prepped Meat Only ({product.netWeightGrams}g): </span>
                  <span>
                    Gross weight {product.grossWeightGrams}g before cleaning
                    {wasteSaved > 0 ? ` (${wasteSaved}g wastage removed)` : ''}.
                  </span>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-semibold">
                {product.spiceLevel !== 'NONE' && (
                  <span className="flex items-center gap-1 rounded-lg bg-orange-50 px-2.5 py-1 text-orange-700">
                    <Flame className="h-3 w-3" /> Spice: {product.spiceLevel}
                  </span>
                )}
                {product.prepTimeMinutes > 0 && (
                  <span className="flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-brand-700">
                    <Clock className="h-3 w-3" /> Cooks in {product.prepTimeMinutes} mins
                  </span>
                )}
                <span className="flex items-center gap-1 rounded-lg bg-sky-50 px-2.5 py-1 text-sky-700">
                  <Snowflake className="h-3 w-3" /> Chilled 0–4°C • Do Not Freeze
                </span>
              </div>
            </div>
          </div>

          {/* Detail Tabs */}
          <div className="border-t border-slate-200 px-4 sm:px-6 pt-3">
            <div className="flex gap-4 border-b border-slate-200 overflow-x-auto no-scrollbar">
              {[
                { id: 'details', label: 'What You Get & Cooking' },
                { id: 'nutrition', label: 'Nutrition & Sourcing' },
                { id: 'reviews', label: `Reviews (${reviews.length})` }
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`pb-2.5 text-xs sm:text-sm font-bold whitespace-nowrap border-b-2 transition ${
                    activeTab === t.id
                      ? 'border-brand-600 text-brand-600'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="py-4 space-y-4 text-sm text-slate-700">
              {activeTab === 'details' && (
                <>
                  <p className="leading-relaxed">{product.description}</p>
                  {whatYouGet.length > 0 && (
                    <div className="rounded-2xl border border-slate-200 p-3.5">
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                        What You Get
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                        {whatYouGet.map((pt) => (
                          <div key={pt} className="flex items-center gap-1.5 text-slate-700">
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                            <span>{pt}</span>
                          </div>
                        ))}
                      </div>
                      {excluded.length > 0 && (
                        <div className="mt-3 border-t border-slate-100 pt-2.5 flex flex-wrap gap-3 text-xs text-rose-700">
                          {excluded.map((ex) => (
                            <span key={ex} className="flex items-center gap-1 font-semibold">
                              <XCircle className="h-3.5 w-3.5 shrink-0" /> No {ex}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="rounded-2xl border border-slate-200 p-3.5">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                        <Info className="h-3.5 w-3.5 text-brand-600" /> Cut Details
                      </div>
                      <p className="mt-1.5 text-xs sm:text-sm text-slate-700">{product.cutDescription}</p>
                    </div>
                    <div className="rounded-2xl border border-slate-200 p-3.5">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                        <ChefHat className="h-3.5 w-3.5 text-brand-600" /> Chef&rsquo;s Cooking Tip
                      </div>
                      <p className="mt-1.5 text-xs sm:text-sm text-slate-700">{product.cookingTips}</p>
                    </div>
                  </div>
                </>
              )}

              {activeTab === 'nutrition' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { label: 'Energy', val: `${product.nutrition?.caloriesPer100g || 0} kcal` },
                      { label: 'Protein', val: `${product.nutrition?.proteinGrams || 0} g` },
                      { label: 'Total Fat', val: `${product.nutrition?.fatGrams || 0} g` },
                      { label: 'Carbs', val: `${product.nutrition?.carbsGrams || 0} g` }
                    ].map((n) => (
                      <div key={n.label} className="rounded-2xl border border-slate-200 bg-slate-50 p-3 text-center">
                        <div className="text-base font-extrabold text-slate-900">{n.val}</div>
                        <div className="text-[11px] font-medium text-slate-500">{n.label} / 100g</div>
                      </div>
                    ))}
                  </div>
                  <div className="rounded-2xl border border-slate-200 p-4 space-y-2 text-xs text-slate-600">
                    <p><strong className="text-slate-900">Sourcing:</strong> {product.sourcingInfo}</p>
                    <p><strong className="text-slate-900">Storage:</strong> {product.storageInstructions}</p>
                    <p><strong className="text-slate-900">Ingredients:</strong> {product.ingredients}</p>
                    <p><strong className="text-slate-900">Marketed By:</strong> {product.marketedBy}</p>
                    <p><strong className="text-slate-900">FSSAI Lic. No.:</strong> {product.fssaiLicense} • SKU: {product.sku}</p>
                  </div>
                </div>
              )}

              {activeTab === 'reviews' && (
                <div className="space-y-4">
                  <form onSubmit={submitReview} className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800">Write a Review</span>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((r) => (
                          <button
                            key={r}
                            type="button"
                            onClick={() => setReviewForm((f) => ({ ...f, rating: r }))}
                            className="p-0.5"
                          >
                            <Star
                              className={`h-4 w-4 ${
                                r <= reviewForm.rating
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-slate-300'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                    <input
                      type="text"
                      required
                      placeholder="Headline (e.g., Super fresh and tender)"
                      value={reviewForm.title}
                      onChange={(e) => setReviewForm((f) => ({ ...f, title: e.target.value }))}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:border-brand-500 focus:outline-none"
                    />
                    <textarea
                      required
                      rows={2}
                      placeholder="Share your experience with the cut, packaging & taste..."
                      value={reviewForm.comment}
                      onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:border-brand-500 focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={submitting}
                      className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-50"
                    >
                      {submitting ? 'Posting...' : isAuthenticated ? 'Post Review' : 'Login to Review'}
                    </button>
                  </form>

                  {reviews.length === 0 ? (
                    <p className="text-center text-xs text-slate-500 py-4">
                      No reviews yet. Be the first to review this cut!
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {reviews.map((r) => (
                        <div key={r.id} className="rounded-2xl border border-slate-200 p-3.5">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-900">{r.authorName}</span>
                            <span className="flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                              <Star className="h-3 w-3 fill-emerald-600 text-emerald-600" />
                              {r.rating}.0
                            </span>
                          </div>
                          <p className="mt-1 text-xs font-bold text-slate-800">{r.title}</p>
                          <p className="mt-0.5 text-xs text-slate-600">{r.comment}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sticky Bottom Purchase Bar Matching Licious PDP */}
        <div className="flex items-center justify-between gap-4 border-t border-slate-200 bg-white px-4 py-3.5 sm:px-6">
          <div>
            <span className="block text-[10px] font-extrabold uppercase tracking-wider text-brand-600">
              Special Price For You • {product.deliverySlotLabel}
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-extrabold text-slate-900">
                ₹{Number(product.sellingPrice).toFixed(0)}
              </span>
              {product.discountPercent > 0 && (
                <span className="text-xs font-extrabold text-emerald-600">
                  {product.discountPercent}% off
                </span>
              )}
              {Number(product.mrp) > Number(product.sellingPrice) && (
                <span className="text-xs text-slate-400 line-through">
                  MRP: ₹{Number(product.mrp).toFixed(0)}
                </span>
              )}
            </div>
            <span className="text-[10px] text-slate-500">
              incl. of all taxes • {product.weightLabel} | {product.piecesCount} | {product.servesCount}
            </span>
          </div>

          {qty === 0 ? (
            <button
              type="button"
              disabled={product.stockQuantity <= 0}
              onClick={() => setProductQuantity(product, 1)}
              className="rounded-xl bg-brand-600 px-6 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-brand-700 disabled:bg-slate-300 transition shrink-0"
            >
              {product.stockQuantity <= 0 ? 'Out of Stock' : 'Add +'}
            </button>
          ) : (
            <div className="flex items-center gap-3 rounded-xl bg-brand-600 px-2 py-1.5 text-white shrink-0">
              <button
                type="button"
                onClick={() => setProductQuantity(product, qty - 1)}
                className="rounded-lg p-1.5 hover:bg-brand-700"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-[28px] text-center text-sm font-extrabold">{qty}</span>
              <button
                type="button"
                onClick={() => setProductQuantity(product, qty + 1)}
                className="rounded-lg p-1.5 hover:bg-brand-700"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
