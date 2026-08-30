import React, { useState, useRef, useEffect } from 'react';
import { 
  ShoppingBag, 
  Search, 
  User as UserIcon, 
  ShieldCheck, 
  Package, 
  Database, 
  Menu, 
  X, 
  ChevronDown, 
  LogOut, 
  ArrowRightLeft, 
  Sparkles,
  SlidersHorizontal,
  ExternalLink
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { Product } from '../types';

interface NavbarProps {
  currentView: 'shop' | 'orders' | 'admin' | 'database';
  onSelectView: (view: 'shop' | 'orders' | 'admin' | 'database') => void;
  onOpenAuth: () => void;
  onOpenTrackLookup: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  products: Product[];
  onSelectProduct: (product: Product) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onSelectView,
  onOpenAuth,
  onOpenTrackLookup,
  searchQuery,
  onSearchChange,
  products,
  onSelectProduct
}) => {
  const { user, role, quickSwitchRole, logout } = useAuth();
  const { totalItemsCount, setIsCartOpen, subtotal } = useCart();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setIsSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchResults = searchQuery.trim()
    ? products.filter(p => 
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.category.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 5)
    : [];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      {/* Top Banner: Quick Demo Role Switcher & Database status */}
      <div className="bg-slate-900 text-slate-200 text-xs py-1.5 px-4 sm:px-8 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            Backend API Active
          </span>
          <span className="hidden md:inline text-slate-400">|</span>
          <span className="hidden md:inline text-slate-300">
            Full-Stack E-Commerce Store with REST APIs & Order Lifecycle
          </span>
        </div>

        {/* Quick Role Switcher Banner */}
        <div className="flex items-center gap-3">
          <span className="text-slate-400 font-medium text-[11px]">Role Access:</span>
          <div className="inline-flex items-center bg-slate-800 p-0.5 rounded-lg border border-slate-700">
            <button
              id="quick-switch-user-btn"
              onClick={() => quickSwitchRole('user')}
              className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-all flex items-center gap-1.5 ${
                role === 'user'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <UserIcon className="w-3 h-3" />
              Customer
            </button>
            <button
              id="quick-switch-admin-btn"
              onClick={() => {
                quickSwitchRole('admin');
                onSelectView('admin');
              }}
              className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-all flex items-center gap-1.5 ${
                role === 'admin'
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <ShieldCheck className="w-3 h-3" />
              Admin
            </button>
          </div>

          <button
            onClick={() => onSelectView('database')}
            className="hidden sm:inline-flex items-center gap-1 text-[11px] font-medium text-amber-300 hover:text-amber-200 bg-amber-950/40 border border-amber-800/40 px-2 py-0.5 rounded-md hover:bg-amber-900/40 transition-colors"
          >
            <Database className="w-3 h-3 text-amber-400" />
            <span>DB & APIs</span>
          </button>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18 gap-4">
          {/* Brand Logo */}
          <div className="flex items-center gap-6">
            <button
              id="brand-logo-btn"
              onClick={() => onSelectView('shop')}
              className="flex items-center gap-2.5 group text-left"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-slate-900 via-blue-900 to-slate-900 bg-clip-text text-transparent font-['Outfit',sans-serif]">
                  NovaMart
                </span>
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-blue-600">
                  Store & Logistics
                </span>
              </div>
            </button>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center gap-1 ml-4">
              <button
                id="nav-catalog-btn"
                onClick={() => onSelectView('shop')}
                className={`px-3.5 py-2 text-sm font-semibold rounded-lg transition-colors ${
                  currentView === 'shop'
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                Products
              </button>

              <button
                id="nav-track-orders-btn"
                onClick={() => {
                  onSelectView('orders');
                }}
                className={`px-3.5 py-2 text-sm font-semibold rounded-lg transition-colors flex items-center gap-1.5 ${
                  currentView === 'orders'
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Package className="w-4 h-4 text-blue-600" />
                <span>Orders & Tracking</span>
              </button>

              {role === 'admin' && (
                <button
                  id="nav-admin-dashboard-btn"
                  onClick={() => onSelectView('admin')}
                  className={`px-3.5 py-2 text-sm font-semibold rounded-lg transition-colors flex items-center gap-1.5 ${
                    currentView === 'admin'
                      ? 'bg-purple-50 text-purple-700'
                      : 'text-purple-600 hover:text-purple-900 hover:bg-purple-50/60'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4 text-purple-600" />
                  <span>Admin Panel</span>
                  <span className="text-[10px] bg-purple-600 text-white px-1.5 py-0.2 rounded font-bold">
                    PRO
                  </span>
                </button>
              )}
            </nav>
          </div>

          {/* Search Bar with Autocomplete Dropdown */}
          <div ref={searchContainerRef} className="hidden md:flex flex-1 max-w-md relative">
            <div className="relative w-full">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Search className="w-4 h-4" />
              </div>
              <input
                id="navbar-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                placeholder="Search products, headphones, smartwatches..."
                className="w-full pl-10 pr-9 py-2 bg-slate-100/90 border border-slate-200/90 rounded-xl text-sm placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => onSearchChange('')}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Autocomplete Dropdown */}
            {isSearchFocused && searchQuery.trim().length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden z-50">
                <div className="p-2 border-b border-slate-100 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Matching Products ({searchResults.length})
                </div>
                {searchResults.length > 0 ? (
                  <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                    {searchResults.map(item => (
                      <button
                        key={item.id}
                        onClick={() => {
                          onSelectProduct(item);
                          setIsSearchFocused(false);
                        }}
                        className="w-full p-2.5 flex items-center gap-3 text-left hover:bg-blue-50/50 transition-colors"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-10 h-10 object-cover rounded-lg border border-slate-100"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-slate-900 truncate">{item.name}</p>
                          <p className="text-xs text-slate-500">{item.category} • ${item.price.toFixed(2)}</p>
                        </div>
                        <span className="text-xs text-blue-600 font-semibold shrink-0">View</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 text-center text-xs text-slate-500">
                    No matching products found for "{searchQuery}"
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Action Icons */}
          <div className="flex items-center gap-2.5">
            {/* Direct Tracking Quick Button */}
            <button
              id="quick-tracking-search-btn"
              onClick={onOpenTrackLookup}
              title="Lookup order status by tracking number"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200/80 rounded-lg transition-colors"
            >
              <Package className="w-3.5 h-3.5 text-blue-600" />
              <span>Track Package</span>
            </button>

            {/* Cart Drawer Trigger */}
            <button
              id="cart-drawer-trigger-btn"
              onClick={() => setIsCartOpen(true)}
              className="relative p-2.5 text-slate-700 hover:text-blue-600 hover:bg-blue-50/80 rounded-xl transition-colors flex items-center gap-2 border border-slate-200/80 bg-white"
            >
              <ShoppingBag className="w-5 h-5 text-slate-800" />
              {totalItemsCount > 0 && (
                <span className="inline-flex items-center justify-center px-2 py-0.5 text-xs font-bold bg-blue-600 text-white rounded-full">
                  {totalItemsCount}
                </span>
              )}
              {totalItemsCount > 0 && (
                <span className="hidden xl:inline text-xs font-bold text-slate-900">
                  ${subtotal.toFixed(2)}
                </span>
              )}
            </button>

            {/* User Account / Profile Menu */}
            <div ref={userMenuRef} className="relative">
              {user ? (
                <button
                  id="user-profile-menu-btn"
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center gap-2 p-1.5 pl-2 pr-3 bg-slate-100 hover:bg-slate-200/80 rounded-xl border border-slate-200/80 transition-colors"
                >
                  <img
                    src={user.avatar || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80'}
                    alt={user.name}
                    className="w-7 h-7 rounded-lg object-cover ring-1 ring-slate-300"
                  />
                  <div className="hidden sm:block text-left">
                    <p className="text-xs font-bold text-slate-900 leading-tight truncate max-w-[110px]">
                      {user.name}
                    </p>
                    <p className="text-[10px] font-semibold text-blue-600 uppercase tracking-wider">
                      {user.role}
                    </p>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                </button>
              ) : (
                <button
                  id="navbar-login-btn"
                  onClick={onOpenAuth}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
                >
                  <UserIcon className="w-3.5 h-3.5" />
                  Sign In
                </button>
              )}

              {/* User Dropdown menu */}
              {isUserMenuOpen && user && (
                <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-2xl shadow-xl py-2 z-50 divide-y divide-slate-100 animate-in fade-in zoom-in-95 duration-100">
                  <div className="px-4 py-3">
                    <p className="text-xs font-semibold text-slate-500">Signed in as</p>
                    <p className="text-sm font-bold text-slate-900 truncate">{user.name}</p>
                    <p className="text-xs text-slate-500 truncate">{user.email}</p>
                    <span className="inline-block mt-1 px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-blue-100 text-blue-700">
                      Role: {user.role.toUpperCase()}
                    </span>
                  </div>

                  <div className="py-1">
                    <button
                      id="dropdown-orders-btn"
                      onClick={() => {
                        onSelectView('orders');
                        setIsUserMenuOpen(false);
                      }}
                      className="w-full px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2 text-left"
                    >
                      <Package className="w-4 h-4 text-blue-600" />
                      <span>My Orders & Shipments</span>
                    </button>

                    {role === 'admin' && (
                      <button
                        id="dropdown-admin-btn"
                        onClick={() => {
                          onSelectView('admin');
                          setIsUserMenuOpen(false);
                        }}
                        className="w-full px-4 py-2 text-xs font-medium text-purple-700 hover:bg-purple-50 flex items-center gap-2 text-left"
                      >
                        <ShieldCheck className="w-4 h-4 text-purple-600" />
                        <span>Admin Control Dashboard</span>
                      </button>
                    )}

                    <button
                      id="dropdown-db-btn"
                      onClick={() => {
                        onSelectView('database');
                        setIsUserMenuOpen(false);
                      }}
                      className="w-full px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2 text-left"
                    >
                      <Database className="w-4 h-4 text-amber-600" />
                      <span>Database & REST Schema</span>
                    </button>
                  </div>

                  <div className="py-1 px-2">
                    <div className="px-2 py-1 text-[10px] font-semibold text-slate-400 uppercase">
                      Quick Switch Demo Role
                    </div>
                    <div className="grid grid-cols-2 gap-1 px-2 pb-1">
                      <button
                        onClick={() => {
                          quickSwitchRole('user');
                          setIsUserMenuOpen(false);
                        }}
                        className={`p-1.5 text-[11px] font-medium rounded-lg border text-center transition-colors ${
                          role === 'user' ? 'bg-blue-50 border-blue-300 text-blue-700 font-bold' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        Customer
                      </button>
                      <button
                        onClick={() => {
                          quickSwitchRole('admin');
                          setIsUserMenuOpen(false);
                        }}
                        className={`p-1.5 text-[11px] font-medium rounded-lg border text-center transition-colors ${
                          role === 'admin' ? 'bg-purple-50 border-purple-300 text-purple-700 font-bold' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        Admin
                      </button>
                    </div>
                  </div>

                  <div className="py-1">
                    <button
                      id="dropdown-logout-btn"
                      onClick={() => {
                        logout();
                        setIsUserMenuOpen(false);
                      }}
                      className="w-full px-4 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 flex items-center gap-2 text-left"
                    >
                      <LogOut className="w-4 h-4 text-rose-500" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile menu toggle button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Search & Navigation Drawer */}
        {isMobileMenuOpen && (
          <div className="lg:hidden py-3 border-t border-slate-200 space-y-3 pb-4">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search catalog products..."
                className="w-full pl-9 pr-4 py-2 bg-slate-100 rounded-xl text-sm border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  onSelectView('shop');
                  setIsMobileMenuOpen(false);
                }}
                className={`p-2.5 rounded-xl text-xs font-semibold text-center border ${
                  currentView === 'shop' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white border-slate-200 text-slate-700'
                }`}
              >
                Products Catalog
              </button>
              <button
                onClick={() => {
                  onSelectView('orders');
                  setIsMobileMenuOpen(false);
                }}
                className={`p-2.5 rounded-xl text-xs font-semibold text-center border ${
                  currentView === 'orders' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white border-slate-200 text-slate-700'
                }`}
              >
                Orders & Tracking
              </button>
            </div>

            {role === 'admin' && (
              <button
                onClick={() => {
                  onSelectView('admin');
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full p-2.5 rounded-xl text-xs font-semibold text-center border flex items-center justify-center gap-2 ${
                  currentView === 'admin' ? 'bg-purple-600 text-white border-purple-600' : 'bg-purple-50 text-purple-700 border-purple-200'
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                Admin Dashboard & Inventory
              </button>
            )}

            <button
              onClick={() => {
                onSelectView('database');
                setIsMobileMenuOpen(false);
              }}
              className="w-full p-2 rounded-xl text-xs font-semibold text-center bg-amber-50 text-amber-800 border border-amber-200 flex items-center justify-center gap-2"
            >
              <Database className="w-4 h-4 text-amber-600" />
              Inspect Database Schema & REST Endpoints
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
