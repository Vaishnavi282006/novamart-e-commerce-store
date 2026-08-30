/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider, useCart } from './context/CartContext';
import { Navbar } from './components/Navbar';
import { ProductCard } from './components/ProductCard';
import { ProductFilterSidebar } from './components/ProductFilterSidebar';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { OrderConfirmationModal } from './components/OrderConfirmationModal';
import { OrderTrackerModal } from './components/OrderTrackerModal';
import { UserOrdersView } from './components/UserOrdersView';
import { AdminDashboard } from './components/AdminDashboard';
import { AuthModal } from './components/AuthModal';
import { Product, Order, Category, FilterState } from './types';
import { api } from './services/api';
import { 
  Sparkles, 
  Truck, 
  RotateCw, 
  ShoppingBag, 
  ShieldCheck, 
  Package, 
  Database,
  ArrowRight,
  Zap,
  SlidersHorizontal,
  Flame,
  CheckCircle2
} from 'lucide-react';

const INITIAL_FILTERS: FilterState = {
  search: '',
  category: 'All',
  minPrice: 0,
  maxPrice: 500,
  inStockOnly: false,
  sortBy: 'featured'
};

function MainStoreApp() {
  const { user, role } = useAuth();
  const { setIsCartOpen } = useCart();

  // Navigation / View State
  const [currentView, setCurrentView] = useState<'shop' | 'orders' | 'admin' | 'database'>('shop');

  // Data States
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);

  // Modals
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [trackingOrder, setTrackingOrder] = useState<Order | null>(null);
  const [isTrackerModalOpen, setIsTrackerModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // Fetch Products & Categories
  const fetchCatalog = async () => {
    setIsLoadingProducts(true);
    try {
      const [prodsData, catsData] = await Promise.all([
        api.getProducts({
          category: filters.category,
          search: filters.search,
          minPrice: filters.minPrice,
          maxPrice: filters.maxPrice,
          inStock: filters.inStockOnly,
          sort: filters.sortBy
        }),
        api.getCategories()
      ]);
      setProducts(prodsData);
      setCategories(catsData);
    } catch (err) {
      console.error('Failed to load products:', err);
    } finally {
      setIsLoadingProducts(false);
    }
  };

  useEffect(() => {
    fetchCatalog();
  }, [filters]);

  const handleFilterChange = (updates: Partial<FilterState>) => {
    setFilters(prev => ({ ...prev, ...updates }));
  };

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
  };

  const handleOpenOrderTracking = (order: Order) => {
    setTrackingOrder(order);
    setIsTrackerModalOpen(true);
  };

  const handleQuickLookup = () => {
    setTrackingOrder(null);
    setIsTrackerModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans selection:bg-blue-600 selection:text-white">
      {/* Top Navbar */}
      <Navbar
        currentView={currentView}
        onSelectView={setCurrentView}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onOpenTrackLookup={handleQuickLookup}
        searchQuery={filters.search}
        onSearchChange={(q) => handleFilterChange({ search: q })}
        products={products}
        onSelectProduct={(p) => setSelectedProduct(p)}
      />

      {/* Main Content Areas */}
      <main className="flex-1">
        {/* VIEW 1: PRODUCTS SHOPPING CATALOG */}
        {currentView === 'shop' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
            {/* Hero Promo Banner */}
            <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 text-white p-6 sm:p-10 shadow-xl border border-slate-800">
              <div className="relative z-10 max-w-2xl space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-bold uppercase tracking-wider">
                  <Flame className="w-3.5 h-3.5 text-amber-400" />
                  <span>Next-Gen Audio, Ergonomics & Wearables</span>
                </div>
                <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight font-['Outfit',sans-serif] leading-tight">
                  Engineered for Performance. <br className="hidden sm:inline" />
                  Designed for Modern Living.
                </h1>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-lg">
                  Explore high-precision electronics, active hybrid headphones, and workspace gear. Enjoy <strong>free express shipping</strong> and live GPS carrier status tracking.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    onClick={() => handleFilterChange({ category: 'Electronics' })}
                    className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-blue-500/30 flex items-center gap-2 transition-all active:scale-95"
                  >
                    <span>Shop Electronics</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-white/10 backdrop-blur-md text-xs text-slate-200">
                    <span className="font-mono font-bold text-amber-300">SAVE20</span>
                    <span className="text-[11px] text-slate-300">for 20% off checkout</span>
                  </div>
                </div>
              </div>

              {/* Decorative Glow */}
              <div className="absolute right-0 top-0 bottom-0 w-1/2 bg-gradient-to-l from-blue-600/20 to-transparent pointer-events-none" />
            </div>

            {/* Department Quick Chips */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
              <button
                onClick={() => handleFilterChange({ category: 'All' })}
                className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition-all ${
                  filters.category === 'All'
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                All Departments
              </button>
              {categories.map((cat) => {
                const isActive = filters.category.toLowerCase() === cat.name.toLowerCase();
                return (
                  <button
                    key={cat.id}
                    onClick={() => handleFilterChange({ category: cat.name })}
                    className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition-all ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                        : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {cat.name} ({cat.itemCount})
                  </button>
                );
              })}
            </div>

            {/* Main Catalog Grid with Sidebar */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
              {/* Desktop Filter Sidebar */}
              <div className="hidden lg:block lg:col-span-1 sticky top-24">
                <ProductFilterSidebar
                  categories={categories}
                  filters={filters}
                  onFilterChange={handleFilterChange}
                  onResetFilters={handleResetFilters}
                  totalProductsCount={products.length}
                />
              </div>

              {/* Products Grid */}
              <div className="lg:col-span-3 space-y-4">
                {/* Results Header Bar */}
                <div className="bg-white rounded-2xl p-4 border border-slate-200/90 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2 font-semibold text-slate-700">
                    <span>Showing</span>
                    <strong className="text-slate-900 font-bold">{products.length}</strong>
                    <span>products in</span>
                    <span className="text-blue-600 font-bold">{filters.category}</span>
                  </div>

                  {/* Mobile Filters Toggle Button */}
                  <button
                    onClick={() => setIsMobileFilterOpen(!isMobileFilterOpen)}
                    className="lg:hidden px-3.5 py-1.5 bg-slate-100 border border-slate-200 rounded-lg font-bold text-slate-700 flex items-center gap-1.5"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>Filter & Sort</span>
                  </button>

                  <div className="hidden sm:flex items-center gap-2">
                    <span className="text-slate-400">Sorted by:</span>
                    <select
                      value={filters.sortBy}
                      onChange={(e) => handleFilterChange({ sortBy: e.target.value as any })}
                      className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 font-bold text-slate-800 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                    >
                      <option value="featured">Featured / Best Match</option>
                      <option value="price-asc">Price: Low to High</option>
                      <option value="price-desc">Price: High to Low</option>
                      <option value="rating">Highest Rated</option>
                      <option value="newest">Newest Arrivals</option>
                    </select>
                  </div>
                </div>

                {/* Mobile Filter Drawer */}
                {isMobileFilterOpen && (
                  <div className="lg:hidden mb-4">
                    <ProductFilterSidebar
                      categories={categories}
                      filters={filters}
                      onFilterChange={(u) => {
                        handleFilterChange(u);
                        setIsMobileFilterOpen(false);
                      }}
                      onResetFilters={handleResetFilters}
                      totalProductsCount={products.length}
                    />
                  </div>
                )}

                {/* Product Cards Grid */}
                {isLoadingProducts ? (
                  <div className="p-16 text-center text-slate-400 bg-white rounded-3xl border border-slate-200">
                    <RotateCw className="w-8 h-8 mx-auto mb-2 animate-spin text-blue-600" />
                    <p className="text-sm font-semibold text-slate-700">Loading catalog from backend API...</p>
                  </div>
                ) : products.length === 0 ? (
                  <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center">
                    <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <h3 className="text-base font-bold text-slate-900">No products match your filter criteria</h3>
                    <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                      Try widening your price range, searching for another keyword, or resetting filters.
                    </p>
                    <button
                      onClick={handleResetFilters}
                      className="mt-5 px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md"
                    >
                      Reset All Filters
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                    {products.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        onOpenDetail={(p) => setSelectedProduct(p)}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* VIEW 2: USER ORDERS & SHIPMENT TRACKING */}
        {currentView === 'orders' && (
          <UserOrdersView
            onTrackOrder={handleOpenOrderTracking}
            onExploreShop={() => setCurrentView('shop')}
          />
        )}

        {/* VIEW 3: ADMIN CONTROL DASHBOARD */}
        {currentView === 'admin' && (
          <AdminDashboard
            onTrackOrder={handleOpenOrderTracking}
          />
        )}

        {/* VIEW 4: DIRECT DATABASE & REST SCHEMA VIEW */}
        {currentView === 'database' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <span className="px-2.5 py-0.5 rounded bg-amber-100 text-amber-900 text-xs font-bold uppercase">
                  Data Layer Architecture
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1 font-['Outfit',sans-serif]">
                  Relational Database Schemas & REST APIs
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Full inspection of backend relational models, tables, columns, indexes, and Express RESTful endpoints.
                </p>
              </div>
              <button
                onClick={() => setCurrentView('shop')}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md"
              >
                Back to Shop Catalog
              </button>
            </div>
            <AdminDashboard onTrackOrder={handleOpenOrderTracking} />
          </div>
        )}
      </main>

      {/* FOOTER */}
      <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 text-xs py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 text-white font-bold text-base mb-2 font-['Outfit',sans-serif]">
                <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center">
                  <ShoppingBag className="w-4 h-4" />
                </div>
                <span>NovaMart Store</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Full-stack modern e-commerce application featuring product catalog, cart, multi-step checkout, role-based admin/user access, and live order milestone tracking.
              </p>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-3">Key Features</h4>
              <ul className="space-y-1.5 text-xs text-slate-400">
                <li>• Real-Time Stock Reservation</li>
                <li>• Multi-Step Checkout & Coupons</li>
                <li>• Order Tracking & Dispatch Timelines</li>
                <li>• Role-Based Access (Admin/User)</li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-3">Backend & Database</h4>
              <ul className="space-y-1.5 text-xs text-slate-400">
                <li>• Express 4 RESTful Endpoints</li>
                <li>• Relational Tables (`users`, `products`, `orders`)</li>
                <li>• Inventory CRUD & Stock Meters</li>
                <li>• Live Analytics Aggregation</li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-3">Quick Switch Demo</h4>
              <p className="text-xs text-slate-400 mb-2">
                Currently logged in as: <strong className="text-white">{user?.name || 'Customer'}</strong> ({role.toUpperCase()})
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setIsAuthModalOpen(true)}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg border border-slate-700"
                >
                  Change Account
                </button>
                <button
                  onClick={handleQuickLookup}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg"
                >
                  Track an Order
                </button>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-slate-500 text-[11px]">
            <p>© 2026 NovaMart E-Commerce Full-Stack Platform. Built with React 19, TypeScript, Tailwind CSS, and Express API.</p>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1 text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Backend Live & Connected
              </span>
            </div>
          </div>
        </div>
      </footer>

      {/* MODALS & DRAWERS */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />

      <CartDrawer
        onProceedToCheckout={() => setIsCheckoutOpen(true)}
        onExploreProducts={() => {
          setCurrentView('shop');
          setIsCartOpen(false);
        }}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        onOrderSuccess={(placedOrder) => {
          setIsCheckoutOpen(false);
          setConfirmedOrder(placedOrder);
          fetchCatalog(); // update stock counts
        }}
      />

      <OrderConfirmationModal
        order={confirmedOrder}
        onClose={() => setConfirmedOrder(null)}
        onTrackOrder={(ord) => {
          setConfirmedOrder(null);
          handleOpenOrderTracking(ord);
        }}
      />

      <OrderTrackerModal
        order={trackingOrder}
        isOpen={isTrackerModalOpen}
        onClose={() => setIsTrackerModalOpen(false)}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <MainStoreApp />
      </CartProvider>
    </AuthProvider>
  );
}
