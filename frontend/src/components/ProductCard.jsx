import { Minus, Plus } from 'lucide-react';
import { useCart } from '../context/CartContext';
import ProductImage from './ProductImage';

export default function ProductCard({ product, onOpenDetail }) {
  const { getQty, setProductQuantity } = useCart();
  const qty = getQty(product.id);
  const outOfStock = product.stockQuantity <= 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card hover:shadow-elevated hover:border-rose-200 transition-all duration-200">
      {/* Image + Licious-style Floating '+' Quick-Add Overlay */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        <div onClick={() => onOpenDetail(product)} className="h-full w-full cursor-pointer">
          <ProductImage
            src={product.imageUrl}
            alt={product.name}
            categoryName={product.categoryName}
            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>

        {/* Bottom-Right Floating + / Qty Stepper (like Licious) */}
        <div className="absolute bottom-2.5 right-2.5">
          {outOfStock ? (
            <span className="rounded-lg bg-slate-900/80 px-2.5 py-1 text-[10px] font-bold text-white">
              Out of Stock
            </span>
          ) : qty === 0 ? (
            <button
              type="button"
              aria-label={`Add ${product.name} to cart`}
              onClick={() => setProductQuantity(product, 1)}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-brand-600 shadow-md border border-slate-100 hover:bg-brand-600 hover:text-white active:scale-95 transition"
            >
              <Plus className="h-5 w-5 stroke-[2.5]" />
            </button>
          ) : (
            <div className="flex items-center rounded-xl bg-brand-600 text-white shadow-md">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setProductQuantity(product, qty - 1)}
                className="px-2 py-1.5 hover:bg-brand-700 rounded-l-xl transition"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[20px] text-center text-xs font-extrabold">{qty}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setProductQuantity(product, qty + 1)}
                className="px-2 py-1.5 hover:bg-brand-700 rounded-r-xl transition"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Content Matching Licious Card Spec */}
      <div
        onClick={() => onOpenDetail(product)}
        className="flex flex-1 cursor-pointer flex-col p-3.5"
      >
        <h3 className="text-sm sm:text-[15px] font-bold leading-snug text-slate-900 line-clamp-2 group-hover:text-brand-600 transition">
          {product.name}
        </h3>

        {/* Weight | Pieces | Serves */}
        <p className="mt-1.5 text-[11px] font-semibold text-slate-500 truncate">
          {product.weightLabel} | {product.piecesCount} | {product.servesCount}
        </p>

        {/* Price + MRP + Discount + Delivery ETA */}
        <div className="mt-auto pt-3">
          <div className="flex flex-wrap items-baseline gap-1.5">
            <span className="text-base font-extrabold text-slate-900">
              ₹{Number(product.sellingPrice).toFixed(0)}
            </span>
            {Number(product.mrp) > Number(product.sellingPrice) && (
              <span className="text-xs text-slate-400 line-through">
                ₹{Number(product.mrp).toFixed(0)}
              </span>
            )}
            {product.discountPercent > 0 && (
              <span className="text-xs font-extrabold text-emerald-600">
                {product.discountPercent}% off
              </span>
            )}
          </div>
          <p className="mt-1 text-[11px] font-semibold text-slate-500">
            {product.deliverySlotLabel}
          </p>
        </div>
      </div>
    </article>
  );
}
