import React, { useState } from 'react';
import { 
  X, 
  Star, 
  ShoppingBag, 
  Check, 
  Truck, 
  Shield, 
  RotateCcw, 
  Package, 
  AlertCircle,
  Sparkles
} from 'lucide-react';
import { Product } from '../types';
import { useCart } from '../context/CartContext';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({ product, onClose }) => {
  const { addToCart } = useCart();
  const [selectedImg, setSelectedImg] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [isAdded, setIsAdded] = useState<boolean>(false);

  if (!product) return null;

  const currentImage = selectedImg || product.image;
  const allImages = [product.image, ...(product.additionalImages || [])];

  const handleAddToCart = () => {
    if (product.stock <= 0) return;
    addToCart(product, quantity);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1800);
  };

  const discountPercent = product.originalPrice && product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
      <div 
        id="product-detail-modal"
        className="relative bg-white rounded-3xl max-w-4xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col md:flex-row max-h-[90vh]"
      >
        {/* Close Button */}
        <button
          id="close-detail-modal-btn"
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 rounded-full bg-white/80 hover:bg-slate-100 text-slate-500 hover:text-slate-900 shadow-xs border border-slate-200/80 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left Column: Image Gallery */}
        <div className="md:w-1/2 bg-slate-100 p-6 flex flex-col justify-between overflow-y-auto">
          <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-white shadow-xs border border-slate-200/60">
            <img
              src={currentImage}
              alt={product.name}
              className="w-full h-full object-cover transition-all duration-300"
            />
            {discountPercent > 0 && (
              <span className="absolute top-3 left-3 px-3 py-1 text-xs font-extrabold uppercase bg-rose-600 text-white rounded-lg shadow-md">
                -{discountPercent}% OFF
              </span>
            )}
          </div>

          {/* Thumbnail Strip */}
          {allImages.length > 1 && (
            <div className="flex gap-2.5 mt-4 overflow-x-auto pb-1">
              {allImages.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImg(img)}
                  className={`w-16 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                    currentImage === img ? 'border-blue-600 ring-2 ring-blue-500/20' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt={`view-${idx}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {/* Value Props */}
          <div className="grid grid-cols-3 gap-2 mt-6 pt-4 border-t border-slate-200/80 text-center">
            <div className="p-2 rounded-xl bg-white/60">
              <Truck className="w-4 h-4 text-blue-600 mx-auto mb-1" />
              <p className="text-[10px] font-bold text-slate-800">Free Shipping</p>
              <p className="text-[9px] text-slate-500">Orders over $150</p>
            </div>
            <div className="p-2 rounded-xl bg-white/60">
              <RotateCcw className="w-4 h-4 text-blue-600 mx-auto mb-1" />
              <p className="text-[10px] font-bold text-slate-800">30-Day Returns</p>
              <p className="text-[9px] text-slate-500">Hassle-free guarantee</p>
            </div>
            <div className="p-2 rounded-xl bg-white/60">
              <Shield className="w-4 h-4 text-blue-600 mx-auto mb-1" />
              <p className="text-[10px] font-bold text-slate-800">2-Year Warranty</p>
              <p className="text-[9px] text-slate-500">Full manufacturer coverage</p>
            </div>
          </div>
        </div>

        {/* Right Column: Product Info & Buy Controls */}
        <div className="md:w-1/2 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto">
          <div>
            {/* Category & Tags */}
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="px-2.5 py-0.8 rounded-md bg-blue-50 text-blue-700 text-xs font-bold uppercase tracking-wider">
                {product.category}
              </span>
              {product.tags?.map((tag, i) => (
                <span key={i} className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px] font-medium">
                  #{tag}
                </span>
              ))}
            </div>

            {/* Title */}
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-['Outfit',sans-serif]">
              {product.name}
            </h1>

            {/* Ratings & Reviews */}
            <div className="flex items-center gap-3 mt-2">
              <div className="flex items-center text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < Math.floor(product.rating)
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-300'
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm font-bold text-slate-800">{product.rating.toFixed(1)}</span>
              <span className="text-xs text-slate-400">({product.reviewsCount} customer reviews)</span>
            </div>

            {/* Price & Savings */}
            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-3xl font-black text-slate-900 font-['Outfit',sans-serif]">
                ${product.price.toFixed(2)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <>
                  <span className="text-base text-slate-400 line-through">
                    ${product.originalPrice.toFixed(2)}
                  </span>
                  <span className="text-xs font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded">
                    Save ${(product.originalPrice - product.price).toFixed(2)}
                  </span>
                </>
              )}
            </div>

            {/* Stock status indicator */}
            <div className="mt-3">
              {product.stock > 5 ? (
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">
                  <Package className="w-3.5 h-3.5 text-emerald-600" />
                  <span>In Stock — {product.stock} units ready to ship</span>
                </div>
              ) : product.stock > 0 ? (
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                  <span>Low Stock Alert — Only {product.stock} left in warehouse</span>
                </div>
              ) : (
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-lg">
                  <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                  <span>Currently Out of Stock</span>
                </div>
              )}
            </div>

            {/* Description */}
            <p className="text-sm text-slate-600 mt-4 leading-relaxed">
              {product.description}
            </p>

            {/* Specifications Table */}
            {product.specs && Object.keys(product.specs).length > 0 && (
              <div className="mt-6">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Technical Specifications
                </h4>
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/80 divide-y divide-slate-200/60">
                  {Object.entries(product.specs).map(([key, value]) => (
                    <div key={key} className="py-1.5 flex justify-between text-xs">
                      <span className="font-medium text-slate-500">{key}</span>
                      <span className="font-semibold text-slate-900 text-right">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Action Box: Quantity + Add to Cart */}
          <div className="mt-8 pt-4 border-t border-slate-200">
            <div className="flex items-center gap-4 mb-3">
              <div className="flex items-center border border-slate-300 rounded-xl bg-slate-50 overflow-hidden">
                <button
                  id="qty-decrement-btn"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1 || product.stock <= 0}
                  className="px-3.5 py-2.5 text-slate-600 hover:bg-slate-200 font-bold disabled:opacity-30"
                >
                  -
                </button>
                <span className="px-4 py-2 text-sm font-bold text-slate-900 min-w-[2rem] text-center">
                  {quantity}
                </span>
                <button
                  id="qty-increment-btn"
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  disabled={quantity >= product.stock || product.stock <= 0}
                  className="px-3.5 py-2.5 text-slate-600 hover:bg-slate-200 font-bold disabled:opacity-30"
                >
                  +
                </button>
              </div>

              <div className="text-xs text-slate-500">
                <span>Subtotal: </span>
                <span className="font-bold text-slate-900 text-sm">
                  ${(product.price * quantity).toFixed(2)}
                </span>
              </div>
            </div>

            <button
              id="modal-add-to-cart-btn"
              onClick={handleAddToCart}
              disabled={product.stock <= 0}
              className={`w-full py-3.5 px-6 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-lg ${
                product.stock <= 0
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                  : isAdded
                  ? 'bg-emerald-600 text-white shadow-emerald-500/20'
                  : 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/25 active:scale-[0.98]'
              }`}
            >
              {isAdded ? (
                <>
                  <Check className="w-5 h-5 stroke-[3]" />
                  <span>Added {quantity} item(s) to Cart!</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-5 h-5" />
                  <span>{product.stock <= 0 ? 'Out of Stock' : `Add to Cart — $${(product.price * quantity).toFixed(2)}`}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
