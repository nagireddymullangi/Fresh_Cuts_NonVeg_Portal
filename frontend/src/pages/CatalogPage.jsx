import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, RotateCcw, SlidersHorizontal, X, Zap } from 'lucide-react';
import { catalogApi } from '../api/client';
import ProductCard from '../components/ProductCard';

const BONE_OPTIONS = [
  { value: '', label: 'All Cuts' },
  { value: 'BONELESS', label: 'Boneless' },
  { value: 'BONE_IN', label: 'Bone-In' },
  { value: 'DEVEINED', label: 'Cleaned & Deveined' },
  { value: 'WHOLE', label: 'Whole / Eggs' },
  { value: 'NA', label: 'Spreads & Plant' }
];

const SPICE_OPTIONS = [
  { value: '', label: 'Any Spice' },
  { value: 'NONE', label: 'Unseasoned / Raw' },
  { value: 'MILD', label: 'Mild' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'SPICY', label: 'Spicy' }
];

export default function CatalogPage({ onOpenDetail }) {
  const [searchParams, setSearchParams] = useSearchParams();

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const selectedCategory = searchParams.get('category') || 'all';
  const searchQuery = searchParams.get('search') || '';
  const bestSellerOnly = searchParams.get('bestSeller') === 'true';

  const [subcategory, setSubcategory] = useState('all');
  const [boneType, setBoneType] = useState('');
  const [spiceLevel, setSpiceLevel] = useState('');
  const [expressOnly, setExpressOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState(900);
  const [sort, setSort] = useState('popular');

  useEffect(() => {
    catalogApi.getCategories().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    setSubcategory('all');
  }, [selectedCategory]);

  useEffect(() => {
    setLoading(true);
    catalogApi
      .getProducts({
        category: selectedCategory !== 'all' ? selectedCategory : undefined,
        subcategory: subcategory !== 'all' ? subcategory : undefined,
        boneType: boneType || undefined,
        spiceLevel: spiceLevel || undefined,
        expressOnly: expressOnly || undefined,
        bestSeller: bestSellerOnly || undefined,
        search: searchQuery || undefined,
        maxPrice: maxPrice < 900 ? maxPrice : undefined,
        sort
      })
      .then(setProducts)
      .finally(() => setLoading(false));
  }, [selectedCategory, subcategory, boneType, spiceLevel, expressOnly, bestSellerOnly, searchQuery, maxPrice, sort]);

  const subcategories = useMemo(() => {
    const set = new Set(products.map((p) => p.subcategory));
    return ['all', ...Array.from(set)];
  }, [products]);

  const selectCategory = (slug) => {
    const next = new URLSearchParams(searchParams);
    if (slug === 'all') next.delete('category');
    else next.set('category', slug);
    next.delete('bestSeller');
    setSearchParams(next);
  };

  const resetFilters = () => {
    setSubcategory('all');
    setBoneType('');
    setSpiceLevel('');
    setExpressOnly(false);
    setMaxPrice(900);
    setSort('popular');
    setSearchParams({});
  };

  const FilterPanel = (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
          <SlidersHorizontal className="h-4 w-4 text-brand-600" /> Filters
        </h3>
        <button
          type="button"
          onClick={resetFilters}
          className="flex items-center gap-1 text-xs font-bold text-brand-600 hover:underline"
        >
          <RotateCcw className="h-3 w-3" /> Reset
        </button>
      </div>

      {/* Express Delivery */}
      <label className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 p-3 cursor-pointer">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
          <Zap className="h-4 w-4 text-amber-500 fill-amber-500" />
          Express 30-Min Only
        </div>
        <input
          type="checkbox"
          checked={expressOnly}
          onChange={(e) => setExpressOnly(e.target.checked)}
          className="h-4 w-4 accent-brand-600 rounded"
        />
      </label>

      {/* Bone / Cut Format */}
      <div>
        <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
          Cut Format
        </div>
        <div className="flex flex-wrap gap-1.5">
          {BONE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setBoneType(opt.value)}
              className={`rounded-xl px-2.5 py-1.5 text-xs font-semibold border transition ${
                boneType === opt.value
                  ? 'border-brand-600 bg-rose-50 text-brand-700'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Spice Level */}
      <div>
        <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
          Spice Level
        </div>
        <div className="flex flex-wrap gap-1.5">
          {SPICE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setSpiceLevel(opt.value)}
              className={`rounded-xl px-2.5 py-1.5 text-xs font-semibold border transition ${
                spiceLevel === opt.value
                  ? 'border-brand-600 bg-rose-50 text-brand-700'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Max Price */}
      <div>
        <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-1.5">
          <span>Max Price</span>
          <span className="text-brand-600">{maxPrice >= 900 ? 'Any' : `Up to ₹${maxPrice}`}</span>
        </div>
        <input
          type="range"
          min={100}
          max={900}
          step={50}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-brand-600"
        />
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-3 sm:px-6 py-5 sm:py-8 pb-24 md:pb-12">
      {/* Category Pill Strip */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-3">
        <button
          type="button"
          onClick={() => selectCategory('all')}
          className={`shrink-0 rounded-full px-4 py-2 text-xs font-extrabold transition ${
            selectedCategory === 'all'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'bg-white border border-slate-200 text-slate-700 hover:border-brand-300'
          }`}
        >
          All Categories
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => selectCategory(c.slug)}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-extrabold transition ${
              selectedCategory === c.slug
                ? 'bg-brand-600 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-700 hover:border-brand-300'
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {/* Subcategory Pills */}
      {subcategories.length > 2 && (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-4">
          {subcategories.map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => setSubcategory(sub)}
              className={`shrink-0 rounded-xl px-3 py-1.5 text-[11px] font-bold transition ${
                subcategory === sub
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {sub === 'all' ? 'All Cuts' : sub}
            </button>
          ))}
        </div>
      )}

      {/* Top Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h1 className="text-lg sm:text-2xl font-extrabold text-slate-900">
            {searchQuery
              ? `Results for "${searchQuery}"`
              : selectedCategory === 'all'
              ? 'All Fresh Cuts & Seafood'
              : categories.find((c) => c.slug === selectedCategory)?.name || 'Catalog'}
          </h1>
          <p className="text-xs text-slate-500">{products.length} fresh packs available</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="flex lg:hidden items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700"
          >
            <Filter className="h-3.5 w-3.5 text-brand-600" /> Filters
          </button>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 focus:border-brand-600 focus:outline-none"
          >
            <option value="popular">Sort: Popular</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="discount">Highest Discount</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-28 rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
            {FilterPanel}
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="h-80 rounded-2xl bg-slate-200/70 animate-pulse" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center">
              <p className="text-base font-bold text-slate-800">No cuts match your filters</p>
              <p className="mt-1 text-xs text-slate-500">
                Try clearing a filter or exploring another meat/seafood category.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-brand-700"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} onOpenDetail={onOpenDetail} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex items-end bg-slate-900/60 backdrop-blur-sm lg:hidden">
          <div className="w-full rounded-t-3xl bg-white p-5 max-h-[85vh] overflow-y-auto">
            <div className="flex justify-end mb-2">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="rounded-full p-1.5 bg-slate-100 text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {FilterPanel}
            <button
              type="button"
              onClick={() => setMobileFilterOpen(false)}
              className="mt-6 w-full rounded-xl bg-brand-600 py-3 text-sm font-extrabold text-white"
            >
              Show {products.length} Cuts
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
