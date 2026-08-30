import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Package, 
  ShoppingBag, 
  TrendingUp, 
  AlertTriangle, 
  DollarSign, 
  Plus, 
  Edit3, 
  Trash2, 
  Check, 
  RotateCw, 
  Search, 
  Sliders, 
  Truck, 
  Clock, 
  Database, 
  Layers, 
  ArrowUpRight,
  Sparkles,
  ExternalLink,
  Code,
  X
} from 'lucide-react';
import { Product, Order, Stats, OrderStatus, Category } from '../types';
import { api } from '../services/api';

interface AdminDashboardProps {
  onTrackOrder: (order: Order) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onTrackOrder }) => {
  const [activeTab, setActiveTab] = useState<'analytics' | 'products' | 'orders' | 'database'>('analytics');
  const [stats, setStats] = useState<Stats | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [dbSchema, setDbSchema] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Filter & Search states
  const [productSearch, setProductSearch] = useState('');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');

  // Product Modal State
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productForm, setProductForm] = useState({
    name: '',
    category: 'Electronics',
    price: 99.99,
    originalPrice: 129.99,
    stock: 15,
    description: '',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
    tags: 'Electronics, Wireless, Premium',
    isFeatured: false
  });

  // Order Status Update State
  const [statusUpdateModal, setStatusUpdateModal] = useState<{
    isOpen: boolean;
    order: Order | null;
    status: OrderStatus;
    note: string;
    location: string;
  }>({
    isOpen: false,
    order: null,
    status: 'processing',
    note: '',
    location: 'Regional Distribution Center'
  });

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [statsData, prodsData, ordersData, catsData, schemaData] = await Promise.all([
        api.getStats(),
        api.getProducts(),
        api.getOrders(undefined, 'admin'),
        api.getCategories(),
        api.getDatabaseSchema()
      ]);
      setStats(statsData);
      setProducts(prodsData);
      setOrders(ordersData);
      setCategories(catsData);
      setDbSchema(schemaData);
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Product CRUD
  const handleOpenAddProduct = () => {
    setEditingProduct(null);
    setProductForm({
      name: '',
      category: categories[0]?.name || 'Electronics',
      price: 99.99,
      originalPrice: 129.99,
      stock: 20,
      description: 'Engineered for premium performance and durability.',
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
      tags: 'New Arrival, Best Seller',
      isFeatured: true
    });
    setIsProductModalOpen(true);
  };

  const handleOpenEditProduct = (prod: Product) => {
    setEditingProduct(prod);
    setProductForm({
      name: prod.name,
      category: prod.category,
      price: prod.price,
      originalPrice: prod.originalPrice || prod.price,
      stock: prod.stock,
      description: prod.description,
      image: prod.image,
      tags: prod.tags?.join(', ') || '',
      isFeatured: !!prod.isFeatured
    });
    setIsProductModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: Partial<Product> = {
        name: productForm.name,
        category: productForm.category,
        price: Number(productForm.price),
        originalPrice: Number(productForm.originalPrice),
        stock: Number(productForm.stock),
        description: productForm.description,
        image: productForm.image,
        tags: productForm.tags.split(',').map(t => t.trim()).filter(Boolean),
        isFeatured: productForm.isFeatured
      };

      if (editingProduct) {
        await api.updateProduct(editingProduct.id, payload);
      } else {
        await api.createProduct(payload);
      }
      setIsProductModalOpen(false);
      loadData();
    } catch (e: any) {
      alert(e.message || 'Failed to save product');
    }
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) return;
    try {
      await api.deleteProduct(id);
      loadData();
    } catch (e: any) {
      alert(e.message || 'Failed to delete product');
    }
  };

  const handleQuickStockChange = async (id: string, delta: number) => {
    try {
      await api.updateStock(id, delta);
      setProducts(prev => prev.map(p => p.id === id ? { ...p, stock: Math.max(0, p.stock + delta) } : p));
    } catch (e: any) {
      console.error(e);
    }
  };

  // Order Status Update
  const handleOpenStatusModal = (order: Order) => {
    setStatusUpdateModal({
      isOpen: true,
      order,
      status: order.status,
      note: '',
      location: 'Regional Sorting Facility'
    });
  };

  const handleConfirmStatusUpdate = async () => {
    if (!statusUpdateModal.order) return;
    try {
      await api.updateOrderStatus(
        statusUpdateModal.order.id,
        statusUpdateModal.status,
        statusUpdateModal.note || undefined,
        statusUpdateModal.location || undefined
      );
      setStatusUpdateModal(prev => ({ ...prev, isOpen: false }));
      loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to update order status');
    }
  };

  const handleResetDb = async () => {
    if (!window.confirm('Reset database to default seed products and orders?')) return;
    try {
      await api.resetDatabase();
      loadData();
      alert('Database reset successfully!');
    } catch (e: any) {
      alert(e.message);
    }
  };

  const filteredProducts = products.filter(p => 
    productSearch ? (
      p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.category.toLowerCase().includes(productSearch.toLowerCase())
    ) : true
  );

  const filteredOrders = orders.filter(o => {
    if (orderStatusFilter !== 'all' && o.status !== orderStatusFilter) return false;
    if (orderSearch) {
      const q = orderSearch.toLowerCase();
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerEmail.toLowerCase().includes(q) ||
        o.trackingNumber.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Admin Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-md bg-purple-100 text-purple-800 text-xs font-bold uppercase flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-purple-700" />
              Store Administration
            </span>
            <span className="text-xs text-slate-400">•</span>
            <span className="text-xs text-slate-500">Full Access (Admin/User RBAC)</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-['Outfit',sans-serif]">
            Management Control Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Manage product inventory, track customer orders, view real-time sales metrics, and inspect backend relational schemas.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={loadData}
            className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-600 hover:text-blue-600 hover:bg-slate-50 transition-colors shadow-xs"
            title="Reload backend data"
          >
            <RotateCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-blue-600' : ''}`} />
          </button>

          <button
            onClick={handleOpenAddProduct}
            className="px-4 py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl shadow-md shadow-purple-500/20 flex items-center gap-1.5 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 mb-8 pb-2">
        <button
          onClick={() => setActiveTab('analytics')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-colors flex items-center gap-2 ${
            activeTab === 'analytics'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Analytics & Sales</span>
        </button>

        <button
          onClick={() => setActiveTab('products')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-colors flex items-center gap-2 ${
            activeTab === 'products'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Products & Stock ({products.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('orders')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-colors flex items-center gap-2 ${
            activeTab === 'orders'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>Orders Management ({orders.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('database')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-colors flex items-center gap-2 ${
            activeTab === 'database'
              ? 'bg-amber-600 text-white shadow-xs'
              : 'text-amber-800 bg-amber-50 hover:bg-amber-100'
          }`}
        >
          <Database className="w-4 h-4" />
          <span>Database & REST APIs</span>
        </button>
      </div>

      {/* TAB 1: ANALYTICS */}
      {activeTab === 'analytics' && stats && (
        <div className="space-y-8 animate-in fade-in">
          {/* KPI Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs">
              <div className="flex items-center justify-between text-xs font-bold uppercase text-slate-400 mb-2">
                <span>Total Gross Revenue</span>
                <DollarSign className="w-4 h-4 text-emerald-600" />
              </div>
              <p className="text-3xl font-black text-slate-900 font-['Outfit',sans-serif]">
                ${stats.totalRevenue.toFixed(2)}
              </p>
              <span className="inline-block mt-2 text-[11px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded">
                +18.4% this month
              </span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs">
              <div className="flex items-center justify-between text-xs font-bold uppercase text-slate-400 mb-2">
                <span>Orders Processed</span>
                <Package className="w-4 h-4 text-blue-600" />
              </div>
              <p className="text-3xl font-black text-slate-900 font-['Outfit',sans-serif]">
                {stats.totalOrders}
              </p>
              <span className="inline-block mt-2 text-[11px] text-blue-700 font-bold bg-blue-50 px-2 py-0.5 rounded">
                Avg Order: ${stats.averageOrderValue.toFixed(2)}
              </span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs">
              <div className="flex items-center justify-between text-xs font-bold uppercase text-slate-400 mb-2">
                <span>Catalog SKUs</span>
                <ShoppingBag className="w-4 h-4 text-purple-600" />
              </div>
              <p className="text-3xl font-black text-slate-900 font-['Outfit',sans-serif]">
                {stats.totalProducts}
              </p>
              <span className="inline-block mt-2 text-[11px] text-purple-700 font-bold bg-purple-50 px-2 py-0.5 rounded">
                Across {categories.length} Categories
              </span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs">
              <div className="flex items-center justify-between text-xs font-bold uppercase text-slate-400 mb-2">
                <span>Low Stock Warnings</span>
                <AlertTriangle className="w-4 h-4 text-amber-600" />
              </div>
              <p className="text-3xl font-black text-slate-900 font-['Outfit',sans-serif]">
                {stats.lowStockCount}
              </p>
              <span className="inline-block mt-2 text-[11px] text-amber-700 font-bold bg-amber-50 px-2 py-0.5 rounded">
                ≤ 5 units remaining
              </span>
            </div>
          </div>

          {/* Revenue by Category & Order Status breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Revenue by Department */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs">
              <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center justify-between">
                <span>Sales Revenue by Department</span>
                <span className="text-xs text-slate-400 font-normal">Real-time aggregate</span>
              </h3>
              <div className="space-y-4">
                {stats.revenueByCategory.map((cat, i) => {
                  const percent = stats.totalRevenue > 0 ? Math.round((cat.revenue / stats.totalRevenue) * 100) : 0;
                  return (
                    <div key={i} className="space-y-1.5">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-slate-800">{cat.category}</span>
                        <span className="text-slate-900 font-bold">
                          ${cat.revenue.toFixed(2)} ({percent}%)
                        </span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Fulfilment Status Counts */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs">
              <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center justify-between">
                <span>Order Fulfilment Pipeline</span>
                <span className="text-xs text-slate-400 font-normal">Live Queue</span>
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {Object.entries(stats.orderStatusCounts).map(([status, count]) => (
                  <div key={status} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60 text-center">
                    <p className="text-xl font-black text-slate-900 font-['Outfit',sans-serif]">{count}</p>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mt-0.5 capitalize">
                      {status.replace(/_/g, ' ')}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PRODUCT INVENTORY MANAGEMENT */}
      {activeTab === 'products' && (
        <div className="space-y-6 animate-in fade-in">
          {/* Search & Actions Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                placeholder="Search products by title, category, or SKU..."
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:ring-2 focus:ring-purple-500/20"
              />
            </div>
            <button
              onClick={handleOpenAddProduct}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Product</span>
            </button>
          </div>

          {/* Products Table */}
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold text-[10px]">
                  <tr>
                    <th className="py-3.5 px-4">Product Details</th>
                    <th className="py-3.5 px-4">Category</th>
                    <th className="py-3.5 px-4">Price</th>
                    <th className="py-3.5 px-4">Stock Inventory</th>
                    <th className="py-3.5 px-4">Rating</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img src={p.image} alt={p.name} className="w-11 h-11 rounded-lg object-cover border border-slate-100" />
                          <div>
                            <p className="font-bold text-slate-900 text-xs">{p.name}</p>
                            <p className="text-[11px] font-mono text-slate-400">SKU: {p.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-semibold text-[11px]">
                          {p.category}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-900 font-['Outfit',sans-serif]">
                        ${p.price.toFixed(2)}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleQuickStockChange(p.id, -1)}
                            disabled={p.stock <= 0}
                            className="p-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold disabled:opacity-30"
                          >
                            -
                          </button>
                          <span className={`font-bold min-w-[2.5rem] text-center ${
                            p.stock === 0 ? 'text-rose-600' : p.stock <= 5 ? 'text-amber-600' : 'text-slate-800'
                          }`}>
                            {p.stock} units
                          </span>
                          <button
                            onClick={() => handleQuickStockChange(p.id, 1)}
                            className="p-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold"
                          >
                            +
                          </button>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-amber-500 font-bold">
                        ★ {p.rating.toFixed(1)} <span className="text-slate-400 font-normal">({p.reviewsCount})</span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => handleOpenEditProduct(p)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                            title="Edit product"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(p.id, p.name)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                            title="Delete product"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: ORDER MANAGEMENT */}
      {activeTab === 'orders' && (
        <div className="space-y-6 animate-in fade-in">
          {/* Order Search & Status Filter */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder="Search by Order #, Customer, Email, or Tracking..."
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:ring-2 focus:ring-purple-500/20"
              />
            </div>

            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-slate-500">Status:</label>
              <select
                value={orderStatusFilter}
                onChange={(e) => setOrderStatusFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
              >
                <option value="all">All Statuses ({orders.length})</option>
                <option value="pending">Pending</option>
                <option value="processing">Processing</option>
                <option value="shipped">Shipped</option>
                <option value="out_for_delivery">Out for Delivery</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          {/* Orders Table */}
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold text-[10px]">
                  <tr>
                    <th className="py-3.5 px-4">Order ID & Date</th>
                    <th className="py-3.5 px-4">Customer</th>
                    <th className="py-3.5 px-4">Items & Amount</th>
                    <th className="py-3.5 px-4">Fulfilment Status</th>
                    <th className="py-3.5 px-4">Tracking Details</th>
                    <th className="py-3.5 px-4 text-right">Update Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredOrders.map((o) => (
                    <tr key={o.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3 px-4">
                        <span className="font-mono font-bold text-slate-900 text-xs block">{o.orderNumber}</span>
                        <span className="text-[11px] text-slate-400">
                          {new Date(o.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-bold text-slate-900">{o.customerName}</p>
                        <p className="text-[11px] text-slate-400">{o.customerEmail}</p>
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-extrabold text-slate-900 font-['Outfit',sans-serif]">${o.total.toFixed(2)}</p>
                        <p className="text-[11px] text-slate-500">{o.items.reduce((s, i) => s + i.quantity, 0)} items ({o.paymentMethod})</p>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                          o.status === 'delivered' ? 'bg-emerald-100 text-emerald-800' :
                          o.status === 'out_for_delivery' ? 'bg-blue-100 text-blue-800 animate-pulse' :
                          o.status === 'shipped' ? 'bg-indigo-100 text-indigo-800' :
                          o.status === 'processing' ? 'bg-amber-100 text-amber-800' :
                          o.status === 'cancelled' ? 'bg-rose-100 text-rose-800' :
                          'bg-slate-100 text-slate-700'
                        }`}>
                          {o.status.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-mono text-[11px] font-bold text-blue-600">{o.trackingNumber}</p>
                        <p className="text-[10px] text-slate-400">{o.carrier}</p>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            onClick={() => onTrackOrder(o)}
                            className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold"
                          >
                            View
                          </button>
                          <button
                            onClick={() => handleOpenStatusModal(o)}
                            className="px-3 py-1 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-bold shadow-xs"
                          >
                            Change Status
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: DATABASE & REST APIS */}
      {activeTab === 'database' && (
        <div className="space-y-6 animate-in fade-in">
          {/* Header info */}
          <div className="bg-slate-900 text-slate-100 rounded-3xl p-6 sm:p-8 border border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="px-2.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-xs font-mono font-bold border border-amber-500/30">
                  Relational SQL & REST API Inspection
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-white mt-2 font-['Outfit',sans-serif]">
                  Full-Stack Architecture & Data Model
                </h2>
                <p className="text-xs text-slate-400 mt-1 max-w-2xl">
                  Demonstrates real-world full-stack database schema design with tables, primary keys, relationships, and Express RESTful API endpoints.
                </p>
              </div>

              <button
                onClick={handleResetDb}
                className="px-4 py-2 bg-rose-600/90 hover:bg-rose-600 text-white text-xs font-bold rounded-xl transition-colors shadow-md"
              >
                Reset Database to Initial Seed
              </button>
            </div>
          </div>

          {/* Database Schema Tables */}
          {dbSchema && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {dbSchema.tables?.map((tbl: any) => (
                <div key={tbl.name} className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
                    <div className="flex items-center gap-2">
                      <Layers className="w-4 h-4 text-purple-600" />
                      <span className="font-mono font-bold text-slate-900 text-sm">
                        TABLE: {tbl.name}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                      {tbl.rowCount} records
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mb-3">{tbl.description}</p>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-[11px]">
                      <thead className="bg-slate-50 text-slate-400 font-bold uppercase text-[9px]">
                        <tr>
                          <th className="p-1.5">Column</th>
                          <th className="p-1.5">Data Type</th>
                          <th className="p-1.5">Description</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-mono text-slate-700">
                        {tbl.columns?.map((col: any) => (
                          <tr key={col.name}>
                            <td className="p-1.5 font-bold text-purple-700">{col.name}</td>
                            <td className="p-1.5 text-slate-500">{col.type}</td>
                            <td className="p-1.5 text-slate-600 font-sans">{col.description}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* REST API Endpoints Interactive Table */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
              <Code className="w-4 h-4 text-blue-600" />
              <span>Available Backend Express REST API Endpoints</span>
            </h3>
            <div className="divide-y divide-slate-100 text-xs">
              {[
                { method: 'GET', path: '/api/products', desc: 'Query catalog with category, search, min/max price, and sorting' },
                { method: 'GET', path: '/api/products/:id', desc: 'Fetch single product details, specs, and inventory' },
                { method: 'POST', path: '/api/products', desc: 'Create new product (Admin authenticated)' },
                { method: 'PUT', path: '/api/products/:id', desc: 'Update product information and pricing (Admin)' },
                { method: 'PATCH', path: '/api/products/:id/stock', desc: 'Adjust stock inventory units' },
                { method: 'GET', path: '/api/orders', desc: 'Fetch orders (filtered by user or all for admin)' },
                { method: 'POST', path: '/api/orders', desc: 'Create new order, validate inventory stock, assign tracking' },
                { method: 'PATCH', path: '/api/orders/:id/status', desc: 'Update order fulfilment status and append timeline log' },
                { method: 'GET', path: '/api/stats', desc: 'Calculate live sales revenue, orders count, and inventory metrics' },
                { method: 'POST', path: '/api/auth/login', desc: 'Authenticate customer or store admin' }
              ].map((ep, i) => (
                <div key={i} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                      ep.method === 'GET' ? 'bg-blue-100 text-blue-800' :
                      ep.method === 'POST' ? 'bg-emerald-100 text-emerald-800' :
                      ep.method === 'PUT' ? 'bg-amber-100 text-amber-800' :
                      'bg-purple-100 text-purple-800'
                    }`}>
                      {ep.method}
                    </span>
                    <span className="font-mono font-bold text-slate-900">{ep.path}</span>
                  </div>
                  <span className="text-slate-500 text-[11px]">{ep.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* PRODUCT CREATE/EDIT MODAL */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="text-base font-bold text-slate-900 font-['Outfit',sans-serif]">
                {editingProduct ? 'Edit Product SKU' : 'Add New Product to Catalog'}
              </h3>
              <button onClick={() => setIsProductModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="p-6 overflow-y-auto space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Product Title</label>
                <input
                  type="text"
                  value={productForm.name}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  required
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  placeholder="e.g. AeroPro Wireless Earbuds"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Department / Category</label>
                  <select
                    value={productForm.category}
                    onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold"
                  >
                    {categories.map(c => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Initial Stock Units</label>
                  <input
                    type="number"
                    value={productForm.stock}
                    onChange={(e) => setProductForm({ ...productForm, stock: Number(e.target.value) })}
                    min="0"
                    required
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Sale Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: Number(e.target.value) })}
                    required
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Original Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={productForm.originalPrice}
                    onChange={(e) => setProductForm({ ...productForm, originalPrice: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Image URL (Unsplash or CDN)</label>
                <input
                  type="url"
                  value={productForm.image}
                  onChange={(e) => setProductForm({ ...productForm, image: e.target.value })}
                  required
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Tags (Comma-separated)</label>
                <input
                  type="text"
                  value={productForm.tags}
                  onChange={(e) => setProductForm({ ...productForm, tags: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="featured-checkbox"
                  checked={productForm.isFeatured}
                  onChange={(e) => setProductForm({ ...productForm, isFeatured: e.target.checked })}
                  className="w-4 h-4 text-purple-600 rounded"
                />
                <label htmlFor="featured-checkbox" className="font-semibold text-slate-700">
                  Feature on Store Homepage
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow-md"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ORDER STATUS UPDATE MODAL */}
      {statusUpdateModal.isOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="text-base font-bold text-slate-900 font-['Outfit',sans-serif]">
                Update Order {statusUpdateModal.order?.orderNumber} Status
              </h3>
              <button
                onClick={() => setStatusUpdateModal(prev => ({ ...prev, isOpen: false }))}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">New Milestone Status</label>
                <select
                  value={statusUpdateModal.status}
                  onChange={(e) => setStatusUpdateModal(prev => ({ ...prev, status: e.target.value as any }))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800"
                >
                  <option value="pending">Pending</option>
                  <option value="processing">Processing & Quality Audit</option>
                  <option value="shipped">Shipped & In Transit</option>
                  <option value="out_for_delivery">Out for Delivery</option>
                  <option value="delivered">Delivered Successfully</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Current Facility Location</label>
                <input
                  type="text"
                  value={statusUpdateModal.location}
                  onChange={(e) => setStatusUpdateModal(prev => ({ ...prev, location: e.target.value }))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  placeholder="e.g. Seattle Central Sort Facility"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Custom Timeline Activity Note</label>
                <textarea
                  rows={2}
                  value={statusUpdateModal.note}
                  onChange={(e) => setStatusUpdateModal(prev => ({ ...prev, note: e.target.value }))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  placeholder="e.g. Departed distribution hub on delivery van #18"
                />
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setStatusUpdateModal(prev => ({ ...prev, isOpen: false }))}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmStatusUpdate}
                  className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow-md"
                >
                  Apply Status Update
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
