import React, { useState } from 'react';
import { 
  X, 
  Search, 
  Package, 
  Truck, 
  CheckCircle2, 
  Clock, 
  MapPin, 
  AlertCircle, 
  Navigation, 
  ShieldCheck,
  Copy,
  Check,
  ChevronRight
} from 'lucide-react';
import { Order, OrderStatus } from '../types';
import { api } from '../services/api';

interface OrderTrackerModalProps {
  order: Order | null;
  isOpen: boolean;
  onClose: () => void;
  onSelectAnotherOrder?: (order: Order) => void;
}

const STATUS_STEPS: { status: OrderStatus; label: string; icon: any }[] = [
  { status: 'pending', label: 'Order Placed', icon: Clock },
  { status: 'processing', label: 'Processing & Quality Check', icon: Package },
  { status: 'shipped', label: 'Shipped & In Transit', icon: Truck },
  { status: 'out_for_delivery', label: 'Out for Delivery', icon: Navigation },
  { status: 'delivered', label: 'Delivered', icon: CheckCircle2 }
];

export const OrderTrackerModal: React.FC<OrderTrackerModalProps> = ({
  order: initialOrder,
  isOpen,
  onClose
}) => {
  const [currentOrder, setCurrentOrder] = useState<Order | null>(initialOrder);
  const [searchCode, setSearchCode] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  React.useEffect(() => {
    setCurrentOrder(initialOrder);
  }, [initialOrder]);

  if (!isOpen) return null;

  const handleSearchOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchCode.trim()) return;

    setIsSearching(true);
    setSearchError(null);
    try {
      const fetched = await api.getOrderById(searchCode.trim());
      setCurrentOrder(fetched);
    } catch (err: any) {
      setSearchError('No order found with this Order ID or Tracking Number.');
    } finally {
      setIsSearching(false);
    }
  };

  const getStepIndex = (status: OrderStatus) => {
    switch (status) {
      case 'pending': return 0;
      case 'processing': return 1;
      case 'shipped': return 2;
      case 'out_for_delivery': return 3;
      case 'delivered': return 4;
      case 'cancelled': return -1;
      default: return 0;
    }
  };

  const activeIndex = currentOrder ? getStepIndex(currentOrder.status) : 0;

  const copyTracking = () => {
    if (!currentOrder) return;
    navigator.clipboard.writeText(currentOrder.trackingNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div 
        id="order-tracker-modal-container"
        className="relative bg-white rounded-3xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]"
      >
        {/* Header with Search */}
        <div className="p-5 sm:p-6 border-b border-slate-100 bg-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-500/30">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold font-['Outfit',sans-serif]">
                Live Package & Order Tracking
              </h2>
              <p className="text-xs text-slate-400">Real-time status synchronization with dispatch carrier</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <form onSubmit={handleSearchOrder} className="relative flex-1 sm:w-64">
              <input
                id="tracker-search-input"
                type="text"
                value={searchCode}
                onChange={(e) => setSearchCode(e.target.value)}
                placeholder="Order ID / Tracking #"
                className="w-full pl-8 pr-12 py-1.5 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
              <button
                type="submit"
                disabled={isSearching}
                className="absolute right-1 top-1 px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold rounded-lg transition-colors"
              >
                {isSearching ? '...' : 'Track'}
              </button>
            </form>

            <button
              id="close-order-tracker-btn"
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 sm:p-8 flex-1 overflow-y-auto space-y-6">
          {searchError && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{searchError}</span>
            </div>
          )}

          {currentOrder ? (
            <>
              {/* Order Info Strip */}
              <div className="bg-slate-50 rounded-2xl p-4 sm:p-5 border border-slate-200/80 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-base font-extrabold text-slate-900 font-mono">
                      {currentOrder.orderNumber}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                      currentOrder.status === 'delivered'
                        ? 'bg-emerald-100 text-emerald-800'
                        : currentOrder.status === 'cancelled'
                        ? 'bg-rose-100 text-rose-800'
                        : 'bg-blue-100 text-blue-800 animate-pulse'
                    }`}>
                      {currentOrder.status.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Placed on {new Date(currentOrder.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} • Customer: {currentOrder.customerName}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 font-bold uppercase">Tracking Code</span>
                    <p className="text-xs font-mono font-bold text-blue-600">{currentOrder.trackingNumber}</p>
                  </div>
                  <button
                    onClick={copyTracking}
                    className="p-2 rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors shadow-xs"
                    title="Copy tracking number"
                  >
                    {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Visual Progress Steps */}
              {currentOrder.status !== 'cancelled' ? (
                <div className="py-4">
                  <div className="relative">
                    {/* Background track line */}
                    <div className="absolute top-5 left-6 right-6 h-1 bg-slate-200 -z-0 hidden sm:block" />
                    {/* Active filled line */}
                    <div 
                      className="absolute top-5 left-6 h-1 bg-blue-600 transition-all duration-500 -z-0 hidden sm:block"
                      style={{
                        width: `${Math.max(0, (activeIndex / (STATUS_STEPS.length - 1)) * 90)}%`
                      }}
                    />

                    {/* Step Nodes */}
                    <div className="grid grid-cols-1 sm:grid-cols-5 gap-4 relative z-10">
                      {STATUS_STEPS.map((stepItem, idx) => {
                        const Icon = stepItem.icon;
                        const isDone = activeIndex >= idx;
                        const isCurrent = activeIndex === idx;

                        return (
                          <div key={stepItem.status} className="flex sm:flex-col items-center gap-3 sm:gap-2 text-left sm:text-center">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                              isCurrent
                                ? 'bg-blue-600 text-white ring-4 ring-blue-500/20 shadow-lg scale-110'
                                : isDone
                                ? 'bg-emerald-600 text-white'
                                : 'bg-slate-100 text-slate-400 border border-slate-300'
                            }`}>
                              <Icon className="w-5 h-5" />
                            </div>
                            <div>
                              <p className={`text-xs font-bold leading-tight ${
                                isCurrent ? 'text-blue-600' : isDone ? 'text-slate-900' : 'text-slate-400'
                              }`}>
                                {stepItem.label}
                              </p>
                              {isCurrent && (
                                <span className="inline-block mt-0.5 text-[10px] font-extrabold text-blue-600 uppercase bg-blue-50 px-1.5 py-0.2 rounded">
                                  Current Status
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-rose-50 rounded-2xl border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-rose-600" />
                  <span>This order has been cancelled and any applied charge was refunded.</span>
                </div>
              )}

              {/* Delivery ETA & Carrier */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100">
                  <div className="flex items-center gap-2 text-blue-800 font-bold mb-1">
                    <Truck className="w-4 h-4 text-blue-600" />
                    <span>Carrier Dispatch Info</span>
                  </div>
                  <p className="text-slate-700">Carrier: <strong>{currentOrder.carrier}</strong></p>
                  <p className="text-slate-700 mt-0.5">Estimated Arrival: <strong className="text-blue-700">{currentOrder.estimatedDelivery}</strong></p>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80">
                  <div className="flex items-center gap-2 text-slate-800 font-bold mb-1">
                    <MapPin className="w-4 h-4 text-slate-600" />
                    <span>Destination Address</span>
                  </div>
                  <p className="text-slate-700 font-medium">{currentOrder.shippingAddress.fullName}</p>
                  <p className="text-slate-500">{currentOrder.shippingAddress.street}, {currentOrder.shippingAddress.city}, {currentOrder.shippingAddress.state} {currentOrder.shippingAddress.zipCode}</p>
                </div>
              </div>

              {/* Timeline Events Log */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  Shipment Activity Timeline ({currentOrder.timeline.length} updates)
                </h4>
                <div className="space-y-3 pl-2 border-l-2 border-slate-200 ml-3">
                  {[...currentOrder.timeline].reverse().map((event, idx) => (
                    <div key={idx} className="relative pl-6">
                      <div className="absolute -left-[31px] top-0.5 w-3 h-3 rounded-full bg-blue-600 ring-4 ring-white" />
                      <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/70">
                        <div className="flex items-center justify-between text-xs font-bold">
                          <span className="text-slate-900">{event.title}</span>
                          <span className="text-[11px] text-slate-400 font-normal">
                            {new Date(event.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {new Date(event.timestamp).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-1">{event.description}</p>
                        {event.location && (
                          <div className="mt-1.5 flex items-center gap-1 text-[11px] text-slate-500 font-medium">
                            <MapPin className="w-3 h-3 text-slate-400" />
                            <span>{event.location}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Items in this order */}
              <div className="pt-3 border-t border-slate-100">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Package Contents ({currentOrder.items.reduce((s, i) => s + i.quantity, 0)} units)
                </h4>
                <div className="divide-y divide-slate-100 bg-slate-50 rounded-2xl p-3 border border-slate-200/80">
                  {currentOrder.items.map((item, i) => (
                    <div key={i} className="py-2 first:pt-0 last:pb-0 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2.5">
                        <img src={item.image} alt={item.name} className="w-9 h-9 rounded-lg object-cover" />
                        <div>
                          <p className="font-bold text-slate-900">{item.name}</p>
                          <p className="text-[11px] text-slate-500">Qty: {item.quantity} × ${item.price.toFixed(2)}</p>
                        </div>
                      </div>
                      <span className="font-extrabold text-slate-900">
                        ${(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="py-12 text-center text-slate-500">
              <Package className="w-12 h-12 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-700">Enter an Order Number or Tracking Code</p>
              <p className="text-xs text-slate-400 mt-1">
                Try searching for sample order <code className="bg-slate-100 px-1.5 py-0.5 rounded font-mono text-blue-600">NM-98241</code> or <code className="bg-slate-100 px-1.5 py-0.5 rounded font-mono text-blue-600">TRK-NV-88392019</code>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
