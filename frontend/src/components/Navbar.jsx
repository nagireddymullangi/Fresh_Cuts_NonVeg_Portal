import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  ChevronRight,
  FlaskConical,
  LayoutGrid,
  LogOut,
  MapPin,
  Package,
  Search,
  ShieldCheck,
  ShoppingBag,
  Store,
  User,
  X
} from 'lucide-react';
import { catalogApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useLocationZone } from '../context/LocationContext';

export default function Navbar({ onSelectProduct }) {
  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin, setAuthModalOpen, logout } = useAuth();
  const { cart, setDrawerOpen } = useCart();
  const { pincode, zone, zonesList, setLocationModalOpen } = useLocationZone();

  const [categories, setCategories] = useState([]);
  const [megaOpen, setMegaOpen] = useState(false);
  const [hoveredCat, setHoveredCat] = useState(null);
  const [storesModalOpen, setStoresModalOpen] = useState(false);
  const [labModalOpen, setLabModalOpen] = useState(false);

  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggest, setShowSuggest] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const searchRef = useRef(null);
  const megaRef = useRef(null);

  useEffect(() => {
    catalogApi
      .getCategories()
      .then((cats) => {
        setCategories(cats);
        if (cats.length > 0) setHoveredCat(cats[0]);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const handleClick = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSuggest(false);
      }
      if (megaRef.current && !megaRef.current.contains(e.target)) {
        setMegaOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(() => {
      catalogApi
        .getProducts({ search: trimmed })
        .then((res) => setSuggestions(res.slice(0, 6)))
        .catch(() => {});
    }, 220);
    return () => clearTimeout(timer);
  }, [query]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setShowSuggest(false);
    navigate(`/catalog?search=${encodeURIComponent(query.trim())}`);
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 sm:gap-4 px-3 py-2.5 sm:px-6 sm:py-3">
          {/* Brand + Location Picker */}
          <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
            <Link to="/" className="flex items-center gap-2 shrink-0 group">
              <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm group-hover:bg-brand-700 transition">
                <span className="text-lg font-extrabold tracking-tighter">FC</span>
              </div>
              <div className="leading-none">
                <span className="block text-lg sm:text-xl font-extrabold tracking-tight text-brand-600">
                  Fresh<span className="text-slate-900">Cuts</span>
                </span>
                <span className="hidden sm:block text-[10px] font-semibold text-slate-400">
                  Born Fresh • 0°–4°C
                </span>
              </div>
            </Link>

            {/* Licious-style Location Picker */}
            <button
              type="button"
              onClick={() => setLocationModalOpen(true)}
              className="flex items-center gap-1.5 rounded-xl px-2 py-1.5 text-left hover:bg-slate-100/80 transition min-w-0 max-w-[170px] sm:max-w-[230px]"
            >
              <MapPin className="h-4 w-4 shrink-0 text-slate-700" />
              <div className="min-w-0">
                <div className="flex items-center gap-1 text-xs font-extrabold text-slate-900 truncate">
                  <span>{zone?.city || 'Bengaluru'}</span>
                  <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                </div>
                <div className="truncate text-[11px] text-slate-500">
                  {zone?.areaName || pincode}
                </div>
              </div>
            </button>
          </div>

          {/* Search Bar (Licious placeholder) */}
          <div ref={searchRef} className="relative hidden md:block flex-1 max-w-md">
            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                type="text"
                value={query}
                onFocus={() => setShowSuggest(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setShowSuggest(true);
                }}
                placeholder="Search for any delicious product"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/90 py-2.5 pl-4 pr-10 text-sm text-slate-800 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-100 transition"
              />
              <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            </form>

            {showSuggest && suggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-1.5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-elevated z-50">
                <div className="px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                  Matching Cuts &amp; Packs
                </div>
                {suggestions.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setShowSuggest(false);
                      onSelectProduct(p);
                    }}
                    className="flex w-full items-center gap-3 px-3.5 py-2.5 text-left hover:bg-rose-50/50 transition border-b border-slate-50 last:border-0"
                  >
                    <img
                      src={p.imageUrl}
                      alt={p.name}
                      className="h-10 w-10 rounded-lg object-cover bg-slate-100 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-800">{p.name}</p>
                      <p className="text-xs text-slate-500">
                        {p.categoryName} • {p.weightLabel} • {p.piecesCount}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-slate-900">₹{p.sellingPrice}</span>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={handleSearchSubmit}
                  className="w-full bg-slate-50 py-2 text-center text-xs font-bold text-brand-600 hover:bg-rose-50 transition"
                >
                  View all results for &ldquo;{query}&rdquo;
                </button>
              </div>
            )}
          </div>

          {/* Right Licious Nav Items */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            {/* Categories Mega Menu */}
            <div ref={megaRef} className="relative hidden lg:block">
              <button
                type="button"
                onClick={() => setMegaOpen((o) => !o)}
                className="flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 transition"
              >
                <LayoutGrid className="h-4 w-4 text-slate-700" />
                <span>Categories</span>
              </button>

              {megaOpen && (
                <div className="absolute right-0 top-full mt-2 flex w-[640px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-elevated z-50">
                  {/* Left Category Column */}
                  <div className="w-64 max-h-[430px] overflow-y-auto border-r border-slate-100 bg-slate-50/70 p-2">
                    {categories.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onMouseEnter={() => setHoveredCat(cat)}
                        onClick={() => {
                          setMegaOpen(false);
                          navigate(`/catalog?category=${cat.slug}`);
                        }}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-bold transition ${
                          hoveredCat?.id === cat.id
                            ? 'bg-white text-brand-600 shadow-sm'
                            : 'text-slate-700 hover:bg-white/60'
                        }`}
                      >
                        <span className="truncate">{cat.name}</span>
                        <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-60" />
                      </button>
                    ))}
                  </div>

                  {/* Right Subcategories Panel */}
                  <div className="flex-1 p-5 flex flex-col justify-between">
                    {hoveredCat && (
                      <div>
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                          <div>
                            <h4 className="text-sm font-extrabold text-slate-900">
                              {hoveredCat.name}
                            </h4>
                            <p className="text-[11px] text-slate-500">{hoveredCat.tagline}</p>
                          </div>
                          <Link
                            to={`/catalog?category=${hoveredCat.slug}`}
                            onClick={() => setMegaOpen(false)}
                            className="text-xs font-extrabold text-brand-600 hover:underline"
                          >
                            View All
                          </Link>
                        </div>
                        <div className="mt-3 grid grid-cols-2 gap-2">
                          {(hoveredCat.subcategories || []).map((sub) => (
                            <button
                              key={sub}
                              type="button"
                              onClick={() => {
                                setMegaOpen(false);
                                navigate(`/catalog?category=${hoveredCat.slug}`);
                              }}
                              className="rounded-xl border border-slate-100 bg-slate-50/60 px-3 py-2 text-left text-xs font-semibold text-slate-700 hover:border-brand-200 hover:bg-rose-50 hover:text-brand-700 transition"
                            >
                              {sub}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Stores Button */}
            <button
              type="button"
              onClick={() => setStoresModalOpen(true)}
              className="hidden xl:flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 transition"
            >
              <Store className="h-4 w-4 text-slate-700" />
              <span>Stores</span>
            </button>

            {/* Lab Reports Button */}
            <button
              type="button"
              onClick={() => setLabModalOpen(true)}
              className="hidden xl:flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 transition"
            >
              <FlaskConical className="h-4 w-4 text-brand-600" />
              <span>Lab Reports</span>
            </button>

            {isAdmin && (
              <Link
                to="/admin"
                className="hidden sm:flex items-center gap-1 rounded-xl bg-amber-50 border border-amber-200 px-2.5 py-1.5 text-xs font-bold text-amber-800 hover:bg-amber-100 transition"
              >
                <ShieldCheck className="h-4 w-4" />
                Admin
              </Link>
            )}

            {isAuthenticated ? (
              <div className="relative hidden md:block">
                <button
                  type="button"
                  onClick={() => setMenuOpen((o) => !o)}
                  className="flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 transition"
                >
                  <User className="h-4 w-4 text-brand-600" />
                  <span className="max-w-[90px] truncate">{user.fullName.split(' ')[0]}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                </button>
                {menuOpen && (
                  <div
                    onMouseLeave={() => setMenuOpen(false)}
                    className="absolute right-0 top-full mt-1.5 w-48 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-elevated z-50"
                  >
                    <Link
                      to="/orders"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Package className="h-4 w-4 text-slate-400" />
                      My Orders
                    </Link>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-amber-700 hover:bg-amber-50"
                      >
                        <ShieldCheck className="h-4 w-4" />
                        Admin Dashboard
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        logout();
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="hidden md:flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 transition"
              >
                <User className="h-4 w-4 text-slate-700" />
                Login
              </button>
            )}

            {/* Cart Button */}
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="flex items-center gap-2 rounded-xl border border-brand-600 bg-white px-3 py-2 text-brand-600 hover:bg-brand-600 hover:text-white active:scale-[0.98] transition"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="text-xs font-extrabold">
                {cart.totalItems > 0
                  ? `${cart.totalItems} • ₹${Math.round(cart.subtotalSelling)}`
                  : 'Cart'}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="px-3 pb-2.5 md:hidden">
          <form onSubmit={handleSearchSubmit} className="relative">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for any delicious product"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-3.5 pr-9 text-sm text-slate-800 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none"
            />
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          </form>
        </div>
      </header>

      {/* Stores Locator Modal */}
      {storesModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-elevated max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Store className="h-5 w-5 text-brand-600" />
                <h3 className="text-lg font-extrabold text-slate-900">FreshCuts Chilled Hubs &amp; Stores</h3>
              </div>
              <button onClick={() => setStoresModalOpen(false)} className="rounded-full p-1 hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-xs text-slate-500 mb-3">
              Temperature-controlled 0°C–4°C meat &amp; seafood hubs across 18 cities.
            </p>
            <div className="flex-1 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {zonesList.map((z) => (
                <div key={z.pincode} className="rounded-xl border border-slate-200 p-3 text-xs">
                  <div className="font-extrabold text-slate-900">{z.city} ({z.pincode})</div>
                  <div className="text-slate-500 mt-0.5">{z.areaName}</div>
                  <div className="mt-1 text-[11px] font-bold text-emerald-700">
                    Express {z.expressEtaMinutes} mins • Open 6 AM – 10 PM
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Lab Reports & Quality Modal */}
      {labModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-elevated">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <FlaskConical className="h-5 w-5 text-brand-600" />
                <h3 className="text-lg font-extrabold text-slate-900">Lab Reports &amp; Certifications</h3>
              </div>
              <button onClick={() => setLabModalOpen(false)} className="rounded-full p-1 hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3 text-xs text-slate-700">
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5">
                <div className="font-extrabold text-emerald-900">FSSC 22000 &amp; FSSAI Certified</div>
                <div className="mt-1 text-emerald-800">FSSAI Lic. No. 10019043002895 • Antibiotic-residue free &amp; zero formalin/ammonia tested.</div>
              </div>
              <ul className="space-y-2 list-disc pl-4">
                <li>150+ quality &amp; microbiological checks per batch</li>
                <li>Ante-mortem &amp; post-mortem veterinary inspection</li>
                <li>Continuous 0°C – 4°C cold-chain telemetry</li>
                <li>RO-purified water washing &amp; vacuum-sealed packs</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
