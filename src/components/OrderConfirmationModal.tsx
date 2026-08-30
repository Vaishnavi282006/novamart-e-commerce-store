import React from 'react';
import { 
  CheckCircle2, 
  Package, 
  ArrowRight, 
  Printer, 
  Truck, 
  Copy, 
  Check, 
  Calendar,
  X
} from 'lucide-react';
import { Order } from '../types';

interface OrderConfirmationModalProps {
  order: Order | null;
  onClose: () => void;
  onTrackOrder: (order: Order) => void;
}

export const OrderConfirmationModal: React.FC<OrderConfirmationModalProps> = ({
  order,
  onClose,
  onTrackOrder
}) => {
  const [copied, setCopied] = React.useState(false);

  if (!order) return null;

  const copyTracking = () => {
    navigator.clipboard.writeText(order.trackingNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
      <div 
        id="order-confirmation-modal"
        className="relative bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 z-10"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Top Celebration Banner */}
        <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white p-6 sm:p-8 text-center relative overflow-hidden">
          <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md text-white flex items-center justify-center mx-auto mb-3 shadow-lg">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <span className="inline-block px-3 py-1 bg-white/20 rounded-full text-xs font-bold uppercase tracking-wider mb-2">
            Order Confirmed & Backend Registered
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-['Outfit',sans-serif]">
            Thank You For Your Order!
          </h1>
          <p className="text-emerald-100 text-xs sm:text-sm mt-1 max-w-md mx-auto">
            We've sent a confirmation receipt to <strong className="text-white">{order.customerEmail}</strong>
          </p>
        </div>

        {/* Tracking & Order Number Bar */}
        <div className="bg-slate-50 p-4 sm:p-5 border-b border-slate-200/80 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="bg-white p-3 rounded-xl border border-slate-200/80 flex flex-col justify-between">
            <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Order Number</span>
            <span className="text-sm font-mono font-bold text-slate-900 mt-1">{order.orderNumber}</span>
          </div>

          <div className="bg-white p-3 rounded-xl border border-slate-200/80 flex items-center justify-between">
            <div>
              <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Tracking Number</span>
              <p className="text-xs font-mono font-bold text-blue-600 mt-0.5">{order.trackingNumber}</p>
            </div>
            <button
              onClick={copyTracking}
              className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors"
              title="Copy tracking number"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Modal Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-5">
          {/* Estimated Delivery Card */}
          <div className="flex items-center gap-4 p-4 rounded-2xl bg-blue-50/60 border border-blue-100 text-xs">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-slate-900">Estimated Delivery: {order.estimatedDelivery}</p>
              <p className="text-slate-500 text-[11px]">Carrier: {order.carrier} • Status: Registered in Fulfillment Center</p>
            </div>
          </div>

          {/* Purchased Items List */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
              Purchased Items ({order.items.length})
            </h4>
            <div className="divide-y divide-slate-100 border border-slate-200/80 rounded-2xl p-3 bg-slate-50/40">
              {order.items.map((item, idx) => (
                <div key={idx} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <img src={item.image} alt={item.name} className="w-10 h-10 rounded-lg object-cover" />
                    <div>
                      <p className="font-bold text-slate-900">{item.name}</p>
                      <p className="text-slate-500 text-[11px]">Qty: {item.quantity} × ${item.price.toFixed(2)}</p>
                    </div>
                  </div>
                  <span className="font-extrabold text-slate-900">
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Pricing Totals */}
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 space-y-1.5 text-xs text-slate-600">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>${order.subtotal.toFixed(2)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-emerald-600 font-bold">
                <span>Discount Savings</span>
                <span>-${order.discount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Shipping Fee</span>
              <span>${order.shippingFee.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Estimated Tax</span>
              <span>${order.tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-base font-black text-slate-900 pt-2 border-t border-slate-200">
              <span>Total Paid</span>
              <span className="text-emerald-700 font-['Outfit',sans-serif]">${order.total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={handlePrint}
            className="px-4 py-2.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-xl transition-colors flex items-center gap-2"
          >
            <Printer className="w-4 h-4" />
            <span>Print Invoice</span>
          </button>

          <button
            id="track-my-order-now-btn"
            onClick={() => {
              onClose();
              onTrackOrder(order);
            }}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold rounded-xl shadow-md flex items-center gap-2 transition-all active:scale-95"
          >
            <Package className="w-4 h-4" />
            <span>Open Real-Time Tracker</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
