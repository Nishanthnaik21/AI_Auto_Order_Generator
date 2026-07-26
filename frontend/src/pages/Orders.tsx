import { useState, useEffect, useCallback } from 'react';
import { Mail, Download, Clock, CheckCircle2, XCircle, FileText, RefreshCw, Zap, ShoppingBag } from 'lucide-react';
import { clsx } from 'clsx';
import api, { type PurchaseOrder } from '../api/client';
import { motion } from 'framer-motion';

const STATUS_STYLES: Record<string, string> = {
  'Generated':      'bg-[#c8d8e4]/30 text-[#2b6777] border border-[#c8d8e4] font-bold shadow-sm',
  'Sent via Email': 'bg-blue-50 text-blue-700 border border-blue-200 font-bold shadow-sm',
  'Confirmed':      'bg-amber-50 text-amber-700 border border-amber-200 font-bold shadow-sm',
  'Received':       'bg-[#52ab98]/15 text-[#2b6777] border border-[#52ab98]/30 font-bold shadow-sm',
  'Cancelled':      'bg-rose-50 text-rose-700 border border-rose-200 font-bold shadow-sm',
};

function StatusIcon({ status }: { status: string }) {
  if (status === 'Generated')      return <FileText className="w-3.5 h-3.5 text-[#2b6777]" />;
  if (status === 'Sent via Email') return <Mail className="w-3.5 h-3.5 text-blue-600" />;
  if (status === 'Confirmed')      return <Clock className="w-3.5 h-3.5 text-amber-600" />;
  if (status === 'Received')       return <CheckCircle2 className="w-3.5 h-3.5 text-[#52ab98]" />;
  if (status === 'Cancelled')      return <XCircle className="w-3.5 h-3.5 text-rose-600" />;
  return null;
}

function formatDate(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  const diff = Math.floor((now.getTime() - d.getTime()) / 1000);
  if (diff < 60)   return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 86400 * 2) return 'Yesterday';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export default function Orders() {
  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionState, setActionState] = useState<Record<number, 'pdf' | 'email' | null>>({});
  const [generatingAI, setGeneratingAI] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const showNotification = (type: 'success' | 'error', msg: string) => {
    setNotification({ type, msg });
    setTimeout(() => setNotification(null), 5000);
  };

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.orders.list(0, 50);
      setOrders(data);
    } catch (err) {
      console.error('Orders fetch failed:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const handleGenerateAI = async () => {
    setGeneratingAI(true);
    try {
      const pos = await api.orders.generateAI();
      showNotification('success', `✅ ${pos.length} AI purchase order(s) created!`);
      fetchOrders();
    } catch (err: unknown) {
      showNotification('error', `⚠️ ${err instanceof Error ? err.message : 'AI generation failed'}`);
    } finally {
      setGeneratingAI(false);
    }
  };

  const handleDownloadPDF = async (order: PurchaseOrder) => {
    setActionState(s => ({ ...s, [order.id]: 'pdf' }));
    try {
      await api.orders.downloadPdf(order.id, order.po_number);
    } catch (err: unknown) {
      showNotification('error', `PDF failed: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setActionState(s => ({ ...s, [order.id]: null }));
    }
  };

  const handleSendEmail = async (order: PurchaseOrder) => {
    setActionState(s => ({ ...s, [order.id]: 'email' }));
    try {
      const res = await api.orders.sendEmail(order.id);
      showNotification('success', `✅ ${res.message}`);
      fetchOrders();
    } catch (err: unknown) {
      showNotification('error', `Email failed: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setActionState(s => ({ ...s, [order.id]: null }));
    }
  };

  // Derived stats
  const aiCount = orders.filter(o => o.is_ai_generated).length;
  const pendingCount = orders.filter(o => ['Generated', 'Sent via Email'].includes(o.status)).length;
  const totalValue = orders.reduce((sum, o) => sum + o.total_amount, 0);

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Toast Notification */}
      {notification && (
        <div className={clsx(
          'fixed top-6 right-6 z-50 px-5 py-3.5 rounded-xl shadow-xl text-xs font-bold animate-in slide-in-from-top-4 duration-200 backdrop-blur-xl border',
          notification.type === 'success' ? 'bg-white text-[#2b6777] border-[#52ab98]' : 'bg-white text-rose-600 border-rose-300'
        )}>
          {notification.msg}
        </div>
      )}

      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-[#2b6777] tracking-tight">Purchase Orders</h2>
          <p className="text-slate-500 font-medium text-sm mt-1">Review AI-generated purchase orders and send supplier dispatches.</p>
        </div>

        <div className="flex flex-wrap gap-3 items-center">
          <button onClick={fetchOrders}
            className="px-4 py-2.5 bg-white border border-[#c8d8e4] text-[#2b6777] rounded-xl text-xs font-bold hover:bg-slate-50 transition-all shadow-sm flex items-center gap-2">
            <RefreshCw className={`w-3.5 h-3.5 text-[#2b6777] ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            onClick={handleGenerateAI}
            disabled={generatingAI}
            className="px-5 py-2.5 bg-gradient-to-r from-[#2b6777] to-[#3a7d8e] hover:from-[#245866] hover:to-[#2b6777] text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <Zap className="w-3.5 h-3.5 fill-white/20" />
            {generatingAI ? 'Generating...' : 'Generate POs (AI)'}
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-[#2b6777] p-7 rounded-2xl shadow-md text-white relative overflow-hidden group"
        >
          <h3 className="text-[#c8d8e4] text-xs font-bold mb-2 uppercase tracking-wider">AI Generated POs</h3>
          <div className="flex items-end justify-between mt-3">
            {loading ? (
              <div className="h-10 w-16 bg-white/20 rounded-xl animate-pulse" />
            ) : (
              <span className="text-4xl font-extrabold tracking-tight text-white">{aiCount}</span>
            )}
            <span className="text-[11px] font-bold bg-[#52ab98] text-white px-3 py-1 rounded-lg border border-white/20 shadow-sm">Total Active</span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.05 }}
          className="card-3d bg-white p-7 rounded-2xl border border-[#c8d8e4]/70 shadow-md relative overflow-hidden group"
        >
          <h3 className="text-slate-500 text-xs font-semibold mb-2 uppercase tracking-wider">Pending Supplier Dispatch</h3>
          <div className="flex items-end justify-between mt-3">
            {loading ? (
              <div className="h-10 w-12 bg-slate-100 rounded-xl animate-pulse" />
            ) : (
              <span className="text-4xl font-extrabold text-[#2b6777] tracking-tight">{pendingCount}</span>
            )}
            <span className={clsx(
              "text-[11px] font-bold px-3 py-1 rounded-lg border",
              pendingCount > 0 ? "text-amber-700 bg-amber-50 border-amber-200" : "text-[#2b6777] bg-[#52ab98]/15 border-[#52ab98]/30"
            )}>
              {pendingCount > 0 ? 'Action Needed' : 'All Clear'}
            </span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="card-3d bg-white p-7 rounded-2xl border border-[#c8d8e4]/70 shadow-md relative overflow-hidden group"
        >
          <h3 className="text-slate-500 text-xs font-semibold mb-2 uppercase tracking-wider">Total Order Value</h3>
          <div className="flex items-end justify-between mt-3">
            {loading ? (
              <div className="h-10 w-28 bg-slate-100 rounded-xl animate-pulse" />
            ) : (
              <span className="text-3xl font-extrabold text-[#2b6777] tracking-tight">₹{totalValue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            )}
            <span className="text-[11px] font-bold text-[#2b6777] bg-[#c8d8e4]/30 border border-[#c8d8e4] px-3 py-1 rounded-lg">All Orders</span>
          </div>
        </motion.div>
      </div>

      {/* Orders Table */}
      <div className="bg-white border border-[#c8d8e4]/70 rounded-2xl overflow-hidden flex flex-col shadow-md">
        <div className="p-5 pb-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
          <h3 className="text-base font-bold text-[#2b6777] tracking-tight flex items-center gap-2">
            Purchase Orders
            <span className="text-[#2b6777] bg-[#c8d8e4]/40 border border-[#c8d8e4] px-2.5 py-0.5 rounded-lg text-xs font-bold ml-1">
              {orders.length} Total
            </span>
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="py-3.5 px-6 text-[10px] font-bold text-slate-500 uppercase tracking-wider">PO Number</th>
                <th className="py-3.5 px-6 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Supplier</th>
                <th className="py-3.5 px-6 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Details</th>
                <th className="py-3.5 px-6 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="py-3.5 px-6 text-[10px] font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={5} className="px-6 py-4">
                      <div className="h-5 bg-slate-100 rounded-lg animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center justify-center">
                      <div className="w-12 h-12 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-center mb-3">
                        <ShoppingBag className="w-6 h-6 text-slate-400" />
                      </div>
                      <p className="text-xs font-bold text-[#2b6777]">No purchase orders generated yet.</p>
                      <p className="text-[11px] font-medium text-slate-500 mt-0.5">Click "Generate POs (AI)" to create automated orders!</p>
                    </div>
                  </td>
                </tr>
              ) : (
                orders.map(order => {
                  const isActing = actionState[order.id];
                  return (
                    <tr key={order.id} className="hover:bg-slate-50/80 transition-colors group">
                      <td className="py-4 px-6 whitespace-nowrap">
                        <div className="flex flex-col">
                          <span className="text-xs font-mono font-bold text-[#2b6777] hover:text-[#52ab98] transition-colors">{order.po_number}</span>
                          <span className="text-[11px] font-medium text-slate-400 mt-0.5 flex items-center gap-1">
                            <Clock className="w-3 h-3 text-slate-400" />
                            {formatDate(order.created_at)}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-6 whitespace-nowrap">
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-slate-800">{order.supplier?.name ?? '—'}</span>
                          <span className="text-[10px] mt-0.5 font-semibold">
                            {order.is_ai_generated ? (
                              <span className="inline-flex items-center gap-1 text-[#2b6777] bg-[#c8d8e4]/30 px-2 py-0.5 rounded border border-[#c8d8e4]">
                                <Zap className="w-3 h-3 text-[#2b6777] fill-[#2b6777]" /> AI Generated
                              </span>
                            ) : (
                              <span className="text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">Manual Order</span>
                            )}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-6 whitespace-nowrap">
                        <div className="flex flex-col">
                          <span className="text-xs font-extrabold text-slate-800">₹{order.total_amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                          <span className="text-[11px] font-medium text-slate-500 mt-0.5">{order.items.length} item(s)</span>
                        </div>
                      </td>
                      <td className="py-4 px-6 whitespace-nowrap">
                        <span className={clsx(
                          'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold',
                          STATUS_STYLES[order.status] ?? 'bg-slate-100 text-slate-600'
                        )}>
                          <StatusIcon status={order.status} />
                          {order.status}
                        </span>
                      </td>
                      <td className="py-4 px-6 whitespace-nowrap text-right">
                        <div className="flex items-center justify-end gap-2 opacity-80 group-hover:opacity-100 transition-opacity">
                          {order.status === 'Generated' && (
                            <button
                              onClick={() => handleSendEmail(order)}
                              disabled={!!isActing}
                              title="Send Email to Supplier"
                              className="p-2 text-[#2b6777] bg-white border border-[#c8d8e4] hover:bg-[#c8d8e4]/30 rounded-lg shadow-sm transition-all disabled:opacity-50"
                            >
                              {isActing === 'email' ? (
                                <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#2b6777]" />
                              ) : (
                                <Mail className="w-3.5 h-3.5" />
                              )}
                            </button>
                          )}
                          <button
                            onClick={() => handleDownloadPDF(order)}
                            disabled={!!isActing}
                            title="Download PDF"
                            className="p-2 text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg shadow-sm transition-all disabled:opacity-50"
                          >
                            {isActing === 'pdf' ? (
                              <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#2b6777]" />
                            ) : (
                              <Download className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
