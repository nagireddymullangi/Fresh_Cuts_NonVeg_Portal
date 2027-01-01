import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Mail, Phone, ShieldCheck, X } from 'lucide-react';
import { useLocationZone } from '../context/LocationContext';

const CITIES = [
  { name: 'Bengaluru', matchCity: 'Bengaluru', pin: '560001' },
  { name: 'NCR', matchCity: 'Delhi NCR', pin: '110001' },
  { name: 'Hyderabad', matchCity: 'Hyderabad', pin: '500001' },
  { name: 'Chandigarh', matchCity: 'Chandigarh', pin: '160001' },
  { name: 'Panchkula', matchCity: 'Panchkula', pin: '134109' },
  { name: 'Mohali', matchCity: 'Mohali', pin: '160055' },
  { name: 'Mumbai', matchCity: 'Mumbai', pin: '400001' },
  { name: 'Pune', matchCity: 'Pune', pin: '411001' },
  { name: 'Chennai', matchCity: 'Chennai', pin: '600001' },
  { name: 'Coimbatore', matchCity: 'Coimbatore', pin: '641001' },
  { name: 'Jaipur', matchCity: 'Jaipur', pin: '302001' },
  { name: 'Cochin', matchCity: 'Cochin', pin: '682001' },
  { name: 'Vijayawada', matchCity: 'Vijayawada', pin: '520001' },
  { name: 'Visakhapatnam', matchCity: 'Visakhapatnam', pin: '530001' },
  { name: 'Kolkata', matchCity: 'Kolkata', pin: '700001' },
  { name: 'Lucknow', matchCity: 'Lucknow', pin: '226001' },
  { name: 'Kanpur', matchCity: 'Kanpur', pin: '208001' },
  { name: 'Nagpur', matchCity: 'Nagpur', pin: '440001' }
];

const USEFUL_LINKS_LEFT = [
  {
    label: 'Why FreshCuts?',
    title: 'Why FreshCuts?',
    body: 'Every FreshCuts cut passes 150+ quality checks, stays chilled between 0°C–4°C (never frozen), and is priced strictly on net prepped weight so you never pay for wastage.'
  },
  {
    label: 'Refer & Earn',
    title: 'Refer & Earn FreshCuts Cash',
    body: 'Invite friends to FreshCuts! Share promo code FIRSTMEAT for 20% off (up to ₹150) on their first order above ₹299, plus save with FRESH15 and FLAT100.'
  },
  {
    label: 'FreshCuts Cash & Cash+',
    title: 'FreshCuts Cash & Cash+',
    body: 'Enjoy instant discounts and cashback offers directly at checkout using active seasonal coupons like FIRSTMEAT, FRESH15, FLAT100, and SEAFOOD75.'
  },
  {
    label: 'Careers',
    title: 'Careers at FreshCuts',
    body: 'We are building India’s most trusted farm-to-fork cold chain for fresh meat and seafood. Reach out to careers@freshcuts.in to explore engineering, culinary, and ops roles.'
  },
  {
    label: 'BLOG',
    title: 'The FreshCuts Kitchen Journal',
    body: 'Discover chef-tested marinades, regional biryani guides, coastal seafood cleaning tips, and nutrition breakdowns across every product page.'
  },
  {
    label: 'About Us',
    title: 'About FreshCuts Gourmet Pvt Ltd.',
    body: 'Inspired by farm-fresh quality standards, FreshCuts delivers antibiotic-residue free chicken, pasture-raised mutton, same-day coastal catch, and 8-minute pan-ready starters across 18 cities.'
  },
  {
    label: 'Bug Bounty Guidelines',
    title: 'Responsible Security Disclosure',
    body: 'Found a vulnerability? Report responsibly to security@freshcuts.in with reproduction steps. Do not access or modify customer data during testing.'
  }
];

const USEFUL_LINKS_RIGHT = [
  {
    label: 'T&C',
    title: 'Terms & Conditions',
    body: 'Orders are fulfilled from temperature-controlled hubs within serviceable pincodes. Express 30-minute ETAs depend on slot availability and local traffic.'
  },
  {
    label: 'FAQ',
    title: 'Frequently Asked Questions',
    body: 'All meats are chilled (never frozen) at 0°C–4°C. Free delivery applies above ₹499. You can track live 5-step cold-chain order status anytime from My Orders.'
  },
  {
    label: 'Privacy Policy',
    title: 'Privacy Policy',
    body: 'Your account, saved addresses, and order history are protected with JWT authentication and encrypted credentials. We never sell personal contact information.'
  },
  {
    label: 'Cancellation & Reschedule Policy',
    title: 'Cancellation & Reschedule Policy',
    body: 'Orders can be cancelled or rescheduled prior to kitchen dispatch. Reach our 24x7 support desk at 1800-4190-786 for urgent slot adjustments.'
  },
  {
    label: 'FSSC 22000 Certification',
    title: 'FSSC 22000 & FSSAI Compliance',
    body: 'Our processing centers are FSSC 22000 certified and FSSAI licensed (Lic. No. 10019043002895), featuring RO-washed hygienic prep and zero chemical preservatives.'
  },
  {
    label: 'CSR Policy',
    title: 'Community & Farmer Partnerships',
    body: 'FreshCuts partners directly with audited bio-secure farms and coastal fishing communities to ensure fair sourcing, sustainable catch, and zero-waste cold logistics.'
  },
  { label: 'Sitemap', to: '/catalog' },
  {
    label: 'FSSAI Licenses',
    title: 'FSSAI Licenses & Quality Assurance',
    body: 'Central FSSAI License No. 10019043002895 — FreshCuts Gourmet Pvt Ltd., Domlur, Bengaluru. Batch-level cold-chain temperature logs are verified prior to dispatch.'
  },
  {
    label: 'Notices',
    title: 'Regulatory & Consumer Notices',
    body: 'Online prices and promotional offers may vary from offline retail store pricing. Product weight is measured after trimming and cleaning (Net Weight).'
  }
];

const POPULAR_SEARCHES = [
  {
    category: 'CHICKEN',
    categorySlug: 'chicken',
    items: [
      { label: 'Chicken Curry Cut (Small Pieces)', search: 'Chicken Curry Cut' },
      { label: 'Chicken Breast - Boneless', search: 'Chicken Breast' },
      { label: 'Chicken Boneless Mini Bites', search: 'Mini Bites' },
      { label: 'Chicken Tangdi / Drumsticks', search: 'Drumsticks' },
      { label: 'Chicken Lollipop - Frenched', search: 'Lollipop' },
      { label: 'Chicken Liver & Gizzard Combo', search: 'Liver' },
      { label: 'Royal Chicken Biryani Cut', search: 'Biryani Cut' }
    ]
  },
  {
    category: 'MUTTON',
    categorySlug: 'mutton',
    items: [
      { label: 'Goat Curry Cut - Rich & Tender', search: 'Goat Curry Cut' },
      { label: 'Pure Goat Mince (Keema)', search: 'Keema' },
      { label: 'Lamb Ribs & Chops', search: 'Lamb Ribs' },
      { label: 'Goat Boneless Cubes', search: 'Goat Boneless' },
      { label: 'Mutton Soup Bones & Paya', search: 'Soup Bones' }
    ]
  },
  {
    category: 'FISH & SEAFOOD',
    categorySlug: 'fish-seafood',
    items: [
      { label: 'Seer Fish (Surmai) Steaks', search: 'Surmai' },
      { label: 'Freshwater Rohu Bengali Cut', search: 'Rohu' },
      { label: 'White Prawns - Cleaned & Deveined', search: 'Prawns' },
      { label: 'Norwegian Atlantic Salmon Fillet', search: 'Salmon' },
      { label: 'Basa Fillet - Boneless', search: 'Basa' },
      { label: 'Three-Spot Blue Crab', search: 'Crab' }
    ]
  },
  {
    category: 'READY TO COOK',
    categorySlug: 'ready-to-cook',
    items: [
      { label: 'Creamy Afghani Chicken', search: 'Afghani' },
      { label: 'Classic Chicken & Cheese Momos', search: 'Momos' },
      { label: 'Purani Dilli Mutton Seekh Kebab', search: 'Seekh Kebab' },
      { label: 'Angara Murgh Tikka', search: 'Angara' },
      { label: 'Crispy Chicken Tenders', search: 'Tenders' },
      { label: 'Honey Chilli Garlic Chicken Wings', search: 'Wings' },
      { label: 'Lucknowi Mutton Galouti Kebab', search: 'Galouti' }
    ]
  },
  {
    category: 'EGGS & SPREADS',
    categorySlug: 'eggs',
    items: [
      { label: 'Classic White Eggs', search: 'White Eggs' },
      { label: 'Free-Range Brown Eggs', search: 'Brown Eggs' },
      { label: 'Country / Desi Eggs', search: 'Country' },
      { label: 'Chunky Herbed Tomato Chicken Spread', search: 'Tomato' },
      { label: 'Chunky Shawarma Chicken Spread', search: 'Shawarma' }
    ]
  },
  {
    category: 'COLD CUTS & MASALA',
    categorySlug: 'cold-cuts',
    items: [
      { label: 'Classic Chicken Breakfast Sausages', search: 'Sausages' },
      { label: 'Peppery Chicken Salami Slices', search: 'Salami' },
      { label: 'Asli Garam Chicken Masala Mix', search: 'Masala' },
      { label: 'UnCrave Plant-Based Seekh Kebab', search: 'UnCrave' }
    ]
  }
];

const PAYMENT_SEALS = [
  { label: 'VISA', tone: 'text-blue-900 border-blue-200 bg-white' },
  { label: 'MasterCard', tone: 'text-rose-700 border-rose-200 bg-white' },
  { label: 'RuPay', tone: 'text-indigo-800 border-indigo-200 bg-white' },
  { label: 'UPI', tone: 'text-emerald-800 border-emerald-200 bg-white' },
  { label: 'Amex', tone: 'text-sky-800 border-sky-200 bg-white' },
  { label: 'Net Banking', tone: 'text-slate-700 border-slate-200 bg-white' },
  { label: 'COD', tone: 'text-amber-800 border-amber-200 bg-white' }
];

export default function Footer() {
  const { zone, selectPincode } = useLocationZone();
  const [infoModal, setInfoModal] = useState(null);

  const openInfo = (title, body) => setInfoModal({ title, body });

  return (
    <>
      <footer className="border-t border-slate-200 bg-[#FAFAFA] text-slate-700 pb-24 md:pb-10">
        <div className="mx-auto max-w-7xl px-4 pt-10 pb-8 sm:px-6 space-y-8">
          {/* 1. Top Brand Logo + Horizontal Rule Divider (Licious-style) */}
          <div className="flex items-center gap-4">
            <Link to="/" className="flex items-center gap-2 shrink-0 group">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white font-extrabold tracking-tighter shadow-sm group-hover:bg-brand-700 transition">
                FC
              </div>
              <div className="leading-none">
                <span className="block text-xl font-extrabold tracking-tight text-brand-600">
                  Fresh<span className="text-slate-900">Cuts</span>
                </span>
                <span className="block text-[9px] font-bold uppercase tracking-widest text-slate-400">
                  Born Fresh
                </span>
              </div>
            </Link>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          {/* 2. Main Multi-Column Grid: App + Social | Useful Links | Contact + Office + Payments */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 border-b border-slate-200 pb-8">
            {/* Column 1: Experience App + Keep In Touch */}
            <div className="md:col-span-4 space-y-6">
              <div className="space-y-3">
                <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-900">
                  Experience FreshCuts App on Mobile
                </h4>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      openInfo(
                        'FreshCuts iOS App',
                        'Order 150+ quality-checked cuts on the go with 30-minute express tracking, live cold-chain updates, and exclusive app-only combos.'
                      )
                    }
                    className="inline-flex items-center gap-2.5 rounded-xl bg-slate-900 px-3.5 py-2 text-left text-white shadow-sm hover:bg-slate-800 transition"
                  >
                    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current shrink-0" aria-hidden="true">
                      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.32c.67-.81 1.12-1.94 1-3.07-.96.04-2.13.64-2.82 1.45-.61.7-.115 1.85-.99 2.95 1.07.08 2.15-.53 2.81-1.33z" />
                    </svg>
                    <span className="leading-tight">
                      <span className="block text-[9px] font-medium text-slate-300">Download on the</span>
                      <span className="block text-xs font-extrabold">App Store</span>
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      openInfo(
                        'FreshCuts Android App',
                        'Get instant reorder reminders, saved pincode slots, and one-tap UPI checkout on the FreshCuts Android experience.'
                      )
                    }
                    className="inline-flex items-center gap-2.5 rounded-xl bg-slate-900 px-3.5 py-2 text-left text-white shadow-sm hover:bg-slate-800 transition"
                  >
                    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current shrink-0" aria-hidden="true">
                      <path d="M3.6 2.3c-.3.3-.5.8-.5 1.4v16.6c0 .6.2 1.1.5 1.4l.1.1 9.3-9.3v-.2L3.7 2.2l-.1.1zm12.5 12.6l-3.1-3.1v-.2l3.1-3.1.1.1 3.7 2.1c1 .6 1 1.6 0 2.2l-3.7 2.1-.1-.1zm-1.1 1.1l-3.2-3.2-9.2 9.2c.3.4.9.4 1.6 0l10.8-6zm0-8.1L4.2 1.9c-.7-.4-1.3-.4-1.6 0l9.2 9.2 3.2-3.2z" />
                    </svg>
                    <span className="leading-tight">
                      <span className="block text-[9px] font-medium uppercase text-slate-300">Get it on</span>
                      <span className="block text-xs font-extrabold">Google Play</span>
                    </span>
                  </button>
                </div>
              </div>

              <div className="space-y-2.5">
                <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-900">
                  Keep in Touch
                </h4>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    aria-label="FreshCuts on X (Twitter)"
                    onClick={() =>
                      openInfo(
                        'FreshCuts on X (Twitter)',
                        'Follow @FreshCutsIndia for weekend feast drops, new coastal catch alerts, and live customer care.'
                      )
                    }
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 hover:border-brand-300 hover:text-brand-600 transition"
                  >
                    <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                  </button>

                  <button
                    type="button"
                    aria-label="FreshCuts on Facebook"
                    onClick={() =>
                      openInfo(
                        'FreshCuts on Facebook',
                        'Join our community of home chefs sharing Sunday mutton curry recipes and grill tips.'
                      )
                    }
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 hover:border-brand-300 hover:text-brand-600 transition"
                  >
                    <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                      <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
                    </svg>
                  </button>

                  <button
                    type="button"
                    aria-label="FreshCuts on Instagram"
                    onClick={() =>
                      openInfo(
                        'FreshCuts on Instagram',
                        'Tag @FreshCuts.in in your weekend biryanis, kebabs, and seafood platters for a chance to be featured!'
                      )
                    }
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 hover:border-brand-300 hover:text-brand-600 transition"
                  >
                    <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="2" aria-hidden="true">
                      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            {/* Column 2: Useful Links (2 sub-columns matching Licious) */}
            <div className="md:col-span-4 space-y-3">
              <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-900">
                Useful Links
              </h4>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-slate-600">
                <div className="flex flex-col space-y-2">
                  {USEFUL_LINKS_LEFT.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => openInfo(item.title, item.body)}
                      className="text-left hover:text-brand-600 transition"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
                <div className="flex flex-col space-y-2">
                  {USEFUL_LINKS_RIGHT.map((item) =>
                    item.to ? (
                      <Link key={item.label} to={item.to} className="hover:text-brand-600 transition">
                        {item.label}
                      </Link>
                    ) : (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => openInfo(item.title, item.body)}
                        className="text-left hover:text-brand-600 transition"
                      >
                        {item.label}
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>

            {/* Column 3: Contact Us + Registered Office + Security & Payment Seals */}
            <div className="md:col-span-4 space-y-4 text-xs">
              <div className="space-y-2">
                <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-900">
                  Contact Us
                </h4>
                <a
                  href="tel:18004190786"
                  className="flex items-center gap-2 text-slate-700 font-semibold hover:text-brand-600 transition"
                >
                  <Phone className="h-3.5 w-3.5 text-brand-600 shrink-0" />
                  <span>Call: 1800-4190-786</span>
                </a>
                <a
                  href="mailto:talktous@freshcuts.in"
                  className="flex items-center gap-2 text-slate-700 font-semibold hover:text-brand-600 transition"
                >
                  <Mail className="h-3.5 w-3.5 text-brand-600 shrink-0" />
                  <span>Talk to us: talktous@freshcuts.in</span>
                </a>
              </div>

              <div className="space-y-1">
                <h5 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-900">
                  Registered Office Address:
                </h5>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  FreshCuts Gourmet Pvt Ltd.
                  <br />
                  Maruti Infotech Center No. 11/1, 12/1, Tower A, Ground Floor, Amarjyothi Layout,
                  Intermediate Ring Road, Domlur, Bengaluru, Karnataka - 560071
                  <br />
                  FSSAI Lic. No. 10019043002895
                </p>
              </div>

              <div className="space-y-1">
                <h5 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-900">
                  Have Security Concerns?
                </h5>
                <p className="text-[11px] text-slate-500">
                  Mail us to:{' '}
                  <a href="mailto:security@freshcuts.in" className="font-semibold text-slate-700 hover:text-brand-600">
                    security@freshcuts.in
                  </a>
                </p>
              </div>

              <div className="pt-1 space-y-1.5">
                <div className="flex items-center gap-1 text-[11px] font-bold text-slate-700">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                  <span>100% Secure Payments</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {PAYMENT_SEALS.map((seal) => (
                    <span
                      key={seal.label}
                      className={`rounded border px-2 py-0.5 text-[10px] font-extrabold tracking-tight ${seal.tone}`}
                    >
                      {seal.label}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 3. Cities We Serve (All 18 Licious Cities) */}
          <div className="space-y-3 border-b border-slate-200 pb-7">
            <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-900">
              Cities We Serve
            </h4>
            <div className="flex flex-wrap gap-2">
              {CITIES.map((c) => {
                const isActive = zone?.city?.toLowerCase() === c.matchCity.toLowerCase();
                return (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => {
                      selectPincode(c.pin);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                      isActive
                        ? 'border-brand-600 bg-brand-50 text-brand-700'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-brand-300 hover:text-brand-600'
                    }`}
                  >
                    {c.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Popular Searches (Licious-style Category + Pipe-Separated Product Links) */}
          <div className="space-y-3 border-b border-slate-200 pb-7 text-xs text-slate-500">
            <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-900">
              Popular Searches
            </h4>
            <div className="space-y-2 leading-relaxed">
              {POPULAR_SEARCHES.map((group) => (
                <div key={group.category} className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                  <Link
                    to={`/catalog?category=${group.categorySlug}`}
                    className="text-[11px] font-extrabold uppercase tracking-wide text-slate-800 hover:text-brand-600 mr-1"
                  >
                    {group.category}:
                  </Link>
                  {group.items.map((item, idx) => (
                    <span key={item.label} className="inline-flex items-center gap-1.5">
                      <Link
                        to={`/catalog?search=${encodeURIComponent(item.search)}`}
                        className="hover:text-brand-600 transition"
                      >
                        {item.label}
                      </Link>
                      {idx < group.items.length - 1 && <span className="text-slate-300">|</span>}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* 5. Brand Motto & Copyright Footer (Licious-style Bottom Block) */}
          <div className="space-y-3 text-center max-w-4xl mx-auto pt-1">
            <h5 className="text-xs font-extrabold text-slate-900">
              We will sell only the meat that we would eat ourselves.
            </h5>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              At FreshCuts, we&rsquo;re big meat-lovers. And by big, we mean huge. So when it comes to
              the meat we put on your plate, we&rsquo;re extremely picky. Every single product is
              handpicked by a team with years of experience and put through 150+ quality checks—kept
              chilled between 0°C–4°C, never frozen.
            </p>
            <div className="pt-2 space-y-1">
              <p className="text-[11px] font-bold text-slate-700">
                &copy; 2026 FreshCuts Gourmet Pvt Ltd. All Rights Reserved.
              </p>
              <p className="text-[10px] text-slate-400">
                FreshCuts is your one-stop fresh meat delivery shop. In here, you get nothing but
                the freshest meat &amp; seafood, delivered straight to your doorstep.
              </p>
            </div>
          </div>
        </div>
      </footer>

      {/* Lightweight Info Modal for Policy / Useful Links / App Badges */}
      {infoModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
          onClick={() => setInfoModal(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-elevated border border-slate-100 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-brand-600 shrink-0" />
                <h3 className="text-base font-extrabold text-slate-900">{infoModal.title}</h3>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setInfoModal(null)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{infoModal.body}</p>
            <div className="pt-2 flex justify-end gap-2">
              <Link
                to="/catalog"
                onClick={() => setInfoModal(null)}
                className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
              >
                Browse Catalog
              </Link>
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700 transition"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
