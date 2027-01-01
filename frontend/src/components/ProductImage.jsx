import { useState } from 'react';
import { UtensilsCrossed } from 'lucide-react';

export default function ProductImage({ src, alt, className = '', categoryName = '' }) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-rose-50 via-orange-50 to-amber-50 text-brand-600 ${className}`}
      >
        <UtensilsCrossed className="h-8 w-8 opacity-75 mb-1.5" />
        <span className="text-[11px] font-semibold uppercase tracking-wider text-rose-700/80 px-2 text-center">
          {categoryName || 'FreshCuts'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
