import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Flame, ShieldCheck, Snowflake, Star, Zap } from 'lucide-react';
import { catalogApi } from '../api/client';
import { useLocationZone } from '../context/LocationContext';
import ProductCard from '../components/ProductCard';
import ProductImage from '../components/ProductImage';

const TESTIMONIALS = [
  {
    name: 'Rohan Mehta',
    city: 'Bengaluru',
    quote: 'Delivered chilled in 26 minutes. Uniform curry pieces and zero trimming waste!'
  },
  {
    name: 'Ananya Iyer',
    city: 'Chennai',
    quote: 'Coastal Surmai steaks were super firm and fresh—zero fishy odor.'
  },
  {
    name: 'Vikram Reddy',
    city: 'Hyderabad',
    quote: 'Sunday goat dum biryani turned out restaurant-grade with FreshCuts goat cuts.'
  },
  {
    name: 'Kabir Khanna',
    city: 'Delhi NCR',
    quote: 'Afghani chicken and cheese momos are our 8-minute weeknight dinner lifesaver.'
  }
];

export default function HomePage({ onOpenDetail }) {
  const { zone } = useLocationZone();
  const [categories, setCategories] = useState([]);
  const [currentHits, setCurrentHits] = useState([]);
  const [seafood, setSeafood] = useState([]);
  const [mutton, setMutton] = useState([]);
  const [under249, setUnder249] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      catalogApi.getCategories(),
      catalogApi.getProducts({ bestSeller: true }),
      catalogApi.getProducts({ category: 'fish-seafood' }),
      catalogApi.getProducts({ category: 'mutton' }),
      catalogApi.getProducts({ maxPrice: 249 })
    ])
      .then(([cats, hits, sea, mut, budget]) => {
        setCategories(cats);
        setCurrentHits(hits.slice(0, 5));
        setSeafood(sea.slice(0, 5));
        setMutton(mut.slice(0, 5));
        setUnder249(budget.slice(0, 5));
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="pb-16 md:pb-8">
      {/* 1. Top Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#2A0813] via-[#6B122B] to-[#1E0A12] text-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-11">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3.5 py-1.5 text-xs font-bold text-amber-300 backdrop-blur-sm">
                <Zap className="h-3.5 w-3.5 fill-amber-300" />
                <span>
                  Delivering to {zone?.city || 'Bengaluru'} • Express {zone?.expressEtaMinutes || 30} mins
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.12]">
                Farm-Fresh Meat &amp; Seafood,{' '}
                <span className="text-rose-300">Never Frozen.</span>
              </h1>

              <p className="max-w-xl text-sm sm:text-base text-rose-100/85 leading-relaxed">
                150+ quality checks, 0°C–4°C cold chain, antibiotic-residue free cuts, coastal catch,
                8-min momos, kebabs &amp; spreads. Pay only for net prepped weight.
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  to="/catalog"
                  className="inline-flex items-center gap-2 rounded-2xl bg-brand-600 px-6 py-3.5 text-sm font-extrabold text-white shadow-lg hover:bg-brand-500 transition"
                >
                  Shop All Categories <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/catalog?category=ready-to-cook"
                  className="inline-flex items-center gap-2 rounded-2xl border border-white/25 bg-white/10 px-5 py-3.5 text-sm font-bold text-white backdrop-blur-sm hover:bg-white/20 transition"
                >
                  <Flame className="h-4 w-4 text-amber-300" />
                  Ready to Cook &amp; Momos
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-3">
              {[
                { title: 'Pay Only Net Weight', desc: 'Zero trimming wastage' },
                { title: '0°C – 4°C Chilled', desc: 'Never frozen, always fresh' },
                { title: '150+ Quality Checks', desc: 'FSSAI & FSSC 22000 certified' },
                { title: '18 Cities Served', desc: '30-min express & morning slots' }
              ].map((card) => (
                <div
                  key={card.title}
                  className="rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-md"
                >
                  <h3 className="text-xs sm:text-sm font-extrabold text-white">{card.title}</h3>
                  <p className="mt-1 text-[11px] text-rose-100/75">{card.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Our Current Hits */}
      <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 sm:pt-10">
        <div className="flex items-end justify-between mb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">Our current hits</h2>
            <p className="text-xs sm:text-sm text-slate-500">Here&rsquo;s what everyone&rsquo;s eating!</p>
          </div>
          <Link to="/catalog?category=bestsellers" className="text-xs sm:text-sm font-bold text-brand-600 hover:underline flex items-center gap-1">
            View All <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
            {[1, 2, 3, 4, 5].map((n) => (
              <div key={n} className="h-72 rounded-2xl bg-slate-200/70 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
            {currentHits.map((p) => (
              <ProductCard key={p.id} product={p} onOpenDetail={onOpenDetail} />
            ))}
          </div>
        )}
      </section>

      {/* 3. What's Cooking Today? (All 21 Licious Categories) */}
      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 sm:pt-12">
        <div className="flex items-end justify-between mb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">What&rsquo;s cooking today?</h2>
            <p className="text-xs sm:text-sm text-slate-500">Freshest meats and much more!</p>
          </div>
          <Link to="/catalog" className="text-xs sm:text-sm font-bold text-brand-600 hover:underline flex items-center gap-1">
            Browse All <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-7 gap-3">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/catalog?category=${cat.slug}`}
              className="group flex flex-col items-center text-center rounded-2xl border border-slate-200/80 bg-white p-2.5 shadow-card hover:border-brand-300 hover:shadow-elevated transition"
            >
              <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-slate-100">
                <ProductImage
                  src={cat.imageUrl}
                  alt={cat.name}
                  categoryName={cat.name}
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <h3 className="mt-2 text-[11px] sm:text-xs font-extrabold text-slate-800 group-hover:text-brand-600 line-clamp-2">
                {cat.name}
              </h3>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Premium Fish & Seafood Selection */}
      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 sm:pt-12">
        <div className="flex items-end justify-between mb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              Premium fish &amp; seafood selection
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">Same-day catch: fresh &amp; flavourful</p>
          </div>
          <Link to="/catalog?category=fish-seafood" className="text-xs sm:text-sm font-bold text-brand-600 hover:underline flex items-center gap-1">
            View All <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {seafood.map((p) => (
            <ProductCard key={p.id} product={p} onOpenDetail={onOpenDetail} />
          ))}
        </div>
      </section>

      {/* 5. Mid-Page Promo Banner (Momos & Ready-to-Cook) */}
      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
        <Link
          to="/catalog?category=momos"
          className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-3xl bg-gradient-to-r from-[#D11243] via-[#B00E37] to-[#7D0A28] p-6 sm:p-8 text-white shadow-elevated hover:opacity-95 transition"
        >
          <div>
            <span className="inline-block rounded-full bg-amber-300 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-900">
              6-Minute Street-Style Favorite
            </span>
            <h3 className="mt-2 text-2xl sm:text-3xl font-extrabold">
              Juicy Chicken &amp; Cheese Momos, Kebabs &amp; Tikkas
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-rose-100">
              Zero preservatives • Comes with fiery red chilli garlic dip
            </p>
          </div>
          <span className="shrink-0 rounded-2xl bg-white px-5 py-3 text-xs sm:text-sm font-extrabold text-brand-700">
            Explore Momos &amp; Starters →
          </span>
        </Link>
      </section>

      {/* 6. Best of Mutton */}
      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 sm:pt-12">
        <div className="flex items-end justify-between mb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">Best of Mutton</h2>
            <p className="text-xs sm:text-sm text-slate-500">Our most tender mutton cuts!</p>
          </div>
          <Link to="/catalog?category=mutton" className="text-xs sm:text-sm font-bold text-brand-600 hover:underline flex items-center gap-1">
            View All <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {mutton.map((p) => (
            <ProductCard key={p.id} product={p} onOpenDetail={onOpenDetail} />
          ))}
        </div>
      </section>

      {/* 7. Cravings on a Budget (All Under ₹249) */}
      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 sm:pt-12">
        <div className="flex items-end justify-between mb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">Cravings on a Budget</h2>
            <p className="text-xs sm:text-sm text-slate-500">All Under ₹249, Limited time deals!</p>
          </div>
          <Link to="/catalog?category=under-249" className="text-xs sm:text-sm font-bold text-brand-600 hover:underline flex items-center gap-1">
            View All <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {under249.map((p) => (
            <ProductCard key={p.id} product={p} onOpenDetail={onOpenDetail} />
          ))}
        </div>
      </section>

      {/* 8. What Our Customers Say */}
      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 sm:pt-12">
        <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">What our customers say</h2>
        <p className="text-xs sm:text-sm text-slate-500 mb-4">Hear it directly from people like you</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {TESTIMONIALS.map((t) => (
            <div key={t.name} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
              <div className="flex items-center gap-1 text-amber-400 mb-2">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} className="h-3.5 w-3.5 fill-amber-400" />
                ))}
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
              <p className="mt-3 text-xs font-extrabold text-slate-900">
                {t.name} <span className="font-medium text-slate-400">• {t.city}</span>
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 9. Brand Promise & Disclaimer Blocks */}
      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 rounded-3xl bg-rose-50/70 border border-rose-100 p-6 sm:p-8">
          <div className="flex items-start gap-3">
            <ShieldCheck className="h-6 w-6 text-brand-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                We will sell only the meat that we would eat ourselves.
              </h3>
              <p className="mt-1 text-xs text-slate-600">
                At FreshCuts, we make it a point to put everything through 150+ quality checks—every
                single cut, every single batch.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Snowflake className="h-6 w-6 text-sky-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                If it&rsquo;s not fresh, we won&rsquo;t sell it.
              </h3>
              <p className="mt-1 text-xs text-slate-600">
                Our products are kept chilled between 0° and 4°C at all times—never frozen. Online
                prices and offers may vary from offline retail store pricing.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
