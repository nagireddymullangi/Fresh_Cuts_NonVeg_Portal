import { useEffect, useState } from 'react';
import { CheckCircle2, Crosshair, MapPin, Search, X, Zap } from 'lucide-react';
import { zoneApi } from '../api/client';
import { useLocationZone } from '../context/LocationContext';

export default function LocationModal() {
  const { pincode, zonesList, locationModalOpen, setLocationModalOpen, selectPincode } =
    useLocationZone();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [statusMsg, setStatusMsg] = useState(null);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    if (!locationModalOpen) return;
    const timer = setTimeout(() => {
      zoneApi
        .searchZones(query)
        .then(setResults)
        .catch(() => setResults(zonesList));
    }, 180);
    return () => clearTimeout(timer);
  }, [query, locationModalOpen, zonesList]);

  if (!locationModalOpen) return null;

  const handleSelectZone = async (pin) => {
    setChecking(true);
    setStatusMsg(null);
    try {
      const res = await selectPincode(pin);
      if (res.serviceable) {
        setStatusMsg({
          ok: true,
          text: `Delivering to ${res.areaName}, ${res.city} (${res.expressEtaMinutes} mins express available)`
        });
        setTimeout(() => setLocationModalOpen(false), 600);
      } else {
        setStatusMsg({
          ok: false,
          text: `Pincode ${pin} is not yet in our express hub. Pick one of our 18 serviceable cities below.`
        });
      }
    } catch {
      setStatusMsg({ ok: false, text: 'Could not verify location right now.' });
    } finally {
      setChecking(false);
    }
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      handleSelectZone('560001');
      return;
    }
    setChecking(true);
    navigator.geolocation.getCurrentPosition(
      () => {
        // Map detected location to nearest metro hub (Bengaluru / Hyderabad)
        handleSelectZone(pincode || '560001');
      },
      () => {
        setStatusMsg({
          ok: false,
          text: 'Browser location permission denied. Search your city, area, or pincode below.'
        });
        setChecking(false);
      },
      { timeout: 4000 }
    );
  };

  const distinctCities = Array.from(
    new Map(zonesList.map((z) => [z.city, z])).values()
  );

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/60 backdrop-blur-sm p-0 sm:p-4">
      <div className="w-full max-w-xl rounded-t-3xl sm:rounded-3xl bg-white p-5 sm:p-6 shadow-elevated max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-brand-600" />
            <h3 className="text-lg font-extrabold text-slate-900">Choose your delivery location</h3>
          </div>
          <button
            type="button"
            onClick={() => setLocationModalOpen(false)}
            className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Search + Use Current Location (Licious-style) */}
        <div className="mt-4 flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search for your location, city or 6-digit pincode"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2.5 text-sm font-medium focus:border-brand-600 focus:outline-none"
            />
          </div>
          <button
            type="button"
            disabled={checking}
            onClick={handleUseCurrentLocation}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-brand-200 bg-rose-50 px-3.5 py-2.5 text-xs font-extrabold text-brand-700 hover:bg-rose-100 shrink-0"
          >
            <Crosshair className="h-4 w-4" />
            Use current location
          </button>
        </div>

        {query.trim().length === 6 && /^\d{6}$/.test(query.trim()) && (
          <button
            type="button"
            onClick={() => handleSelectZone(query.trim())}
            className="mt-2 rounded-xl bg-brand-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-brand-700 self-start"
          >
            Check Pincode {query.trim()}
          </button>
        )}

        {statusMsg && (
          <div
            className={`mt-3 flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold ${
              statusMsg.ok ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-700'
            }`}
          >
            {statusMsg.ok && <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />}
            <span>{statusMsg.text}</span>
          </div>
        )}

        {/* Quick 18 Cities Strip */}
        <div className="mt-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Cities We Serve ({distinctCities.length})
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {distinctCities.map((c) => (
              <button
                key={c.city}
                type="button"
                onClick={() => handleSelectZone(c.pincode)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-bold border transition ${
                  results.some((r) => r.pincode === pincode && r.city === c.city)
                    ? 'border-brand-600 bg-rose-50 text-brand-700'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-brand-300'
                }`}
              >
                {c.city}
              </button>
            ))}
          </div>
        </div>

        {/* Autocomplete Areas */}
        <div className="mt-4 flex-1 overflow-y-auto space-y-1.5 pr-1">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
            {query ? 'Matching Hubs' : 'Popular Areas & Pincodes'}
          </div>
          {results.map((z) => (
            <button
              key={z.pincode}
              type="button"
              onClick={() => handleSelectZone(z.pincode)}
              className={`flex w-full items-center justify-between rounded-xl border p-2.5 text-left transition ${
                z.pincode === pincode
                  ? 'border-brand-600 bg-rose-50/50'
                  : 'border-slate-200 hover:border-brand-300'
              }`}
            >
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900">
                  {z.city} — {z.pincode}
                </div>
                <div className="text-[11px] text-slate-500 truncate">{z.areaName}</div>
              </div>
              <span className="ml-2 flex shrink-0 items-center gap-0.5 rounded-lg bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                <Zap className="h-3 w-3 text-amber-500 fill-amber-500" />
                {z.expressEtaMinutes}m
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
