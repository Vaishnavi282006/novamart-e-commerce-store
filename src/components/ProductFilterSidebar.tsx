import React from 'react';
import { Filter, RotateCcw, Check, Sparkles } from 'lucide-react';
import { Category, FilterState } from '../types';

interface ProductFilterSidebarProps {
  categories: Category[];
  filters: FilterState;
  onFilterChange: (updates: Partial<FilterState>) => void;
  onResetFilters: () => void;
  totalProductsCount: number;
}

export const ProductFilterSidebar: React.FC<ProductFilterSidebarProps> = ({
  categories,
  filters,
  onFilterChange,
  onResetFilters,
  totalProductsCount
}) => {
  return (
    <aside className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
          <Filter className="w-4 h-4 text-blue-600" />
          <span>Filters & Sort</span>
        </div>
        <button
          id="reset-filters-btn"
          onClick={onResetFilters}
          className="text-xs font-semibold text-slate-500 hover:text-blue-600 flex items-center gap-1 transition-colors"
        >
          <RotateCcw className="w-3 h-3" />
          Reset
        </button>
      </div>

      {/* Sort By Dropdown */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
          Sort Catalog
        </label>
        <select
          id="sort-by-select"
          value={filters.sortBy}
          onChange={(e) => onFilterChange({ sortBy: e.target.value as any })}
          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
        >
          <option value="featured">Featured / Best Match</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="rating">Highest Rated</option>
          <option value="newest">Newest Arrivals</option>
        </select>
      </div>

      {/* Categories */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
          Departments ({categories.length})
        </label>
        <div className="space-y-1">
          <button
            onClick={() => onFilterChange({ category: 'All' })}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
              filters.category === 'All'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <span>All Products</span>
            <span className={`text-[11px] px-1.5 py-0.5 rounded-full ${
              filters.category === 'All' ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-500'
            }`}>
              {totalProductsCount}
            </span>
          </button>

          {categories.map((cat) => {
            const isSelected = filters.category.toLowerCase() === cat.name.toLowerCase();
            return (
              <button
                key={cat.id}
                onClick={() => onFilterChange({ category: cat.name })}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  isSelected
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span>{cat.name}</span>
                <span className={`text-[11px] px-1.5 py-0.5 rounded-full ${
                  isSelected ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-500'
                }`}>
                  {cat.itemCount}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
          <span>Max Price</span>
          <span className="text-blue-600 font-extrabold font-['Outfit',sans-serif]">
            ${filters.maxPrice === 500 ? 'Any' : `$${filters.maxPrice}`}
          </span>
        </div>
        <input
          id="price-range-slider"
          type="range"
          min="20"
          max="500"
          step="10"
          value={filters.maxPrice}
          onChange={(e) => onFilterChange({ maxPrice: Number(e.target.value) })}
          className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
        />
        <div className="flex justify-between text-[10px] text-slate-400 mt-1 font-semibold">
          <span>$20</span>
          <span>$250</span>
          <span>$500+</span>
        </div>
      </div>

      {/* In Stock Only Checkbox */}
      <div className="pt-2 border-t border-slate-100">
        <label className="flex items-center gap-2.5 cursor-pointer text-xs font-semibold text-slate-700 hover:text-slate-900">
          <input
            id="in-stock-only-checkbox"
            type="checkbox"
            checked={filters.inStockOnly}
            onChange={(e) => onFilterChange({ inStockOnly: e.target.checked })}
            className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300 rounded-md cursor-pointer"
          />
          <span>In Stock Items Only</span>
        </label>
      </div>

      {/* Promo codes banner */}
      <div className="mt-2 bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 rounded-xl p-3.5 text-xs">
        <div className="flex items-center gap-1.5 text-blue-800 font-bold mb-1">
          <Sparkles className="w-3.5 h-3.5 text-blue-600" />
          <span>Active Promo Codes</span>
        </div>
        <div className="space-y-1 text-[11px] text-slate-600">
          <div className="flex justify-between font-mono">
            <span className="font-bold text-blue-600 bg-white px-1.5 py-0.5 rounded border border-blue-200">SAVE20</span>
            <span>20% OFF Cart</span>
          </div>
          <div className="flex justify-between font-mono">
            <span className="font-bold text-blue-600 bg-white px-1.5 py-0.5 rounded border border-blue-200">WELCOME10</span>
            <span>10% Welcome</span>
          </div>
          <div className="flex justify-between font-mono">
            <span className="font-bold text-blue-600 bg-white px-1.5 py-0.5 rounded border border-blue-200">PRODEV</span>
            <span>$50 Off</span>
          </div>
        </div>
      </div>
    </aside>
  );
};
