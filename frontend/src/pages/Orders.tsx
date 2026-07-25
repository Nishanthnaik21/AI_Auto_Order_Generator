import { useState, useEffect, useCallback } from 'react';
import { Mail, Download, Clock, CheckCircle2, XCircle, FileText, RefreshCw, Zap } from 'lucide-react';
import { clsx } from 'clsx';
import api, { type PurchaseOrder } from '../api/client';

const STATUS_STYLES: Record<string, string> = {
  'Generated':      'bg-slate-100 text-slate-700 border border-slate-200 shadow-sm',
  'Sent via Email': 'bg-blue-50 text-blue-700 border border-blue-100 shadow-sm',
  'Confirmed':      'bg-amber-50 text-amber-700 border border-amber-100 shadow-sm',
  'Received':       'bg-emerald-50 text-emerald-700 border border-emerald-100 shadow-sm',
  'Cancelled':      'bg-rose-50 text-rose-700 border border-rose-100 shadow-sm',
};

function StatusIcon({ status }: { status: string }) {
  if (status === 'Generated')      return <FileText className="w-3.5 h-3.5" />;
  if (status === 'Sent via Email') return <Mail className="w-3.5 h-3.5" />;
  if (status === 'Confirmed')      return <Clock className="w-3.5 h-3.5" />;
  if (status === 'Received')       return <CheckCircle2 className="w-3.5 h-3.5" />;
  if (status === 'Cancelled')      return <XCircle className="w-3.5 h-3.5" />;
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
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700 ease-out">
      {/* Notification */}
      {notification && (
        <div className={clsx(
          'fixed top-6 right-6 z-50 px-5 py-4 rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] text-sm font-bold animate-in slide-in-from-top-4 duration-300 backdrop-blur-md',
          notification.type === 'success' ? 'bg-emerald-50/90 text-emerald-800 border border-emerald-200' : 'bg-rose-50/90 text-rose-800 border border-rose-200'
        )}>
          {notification.msg}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Purchase Orders</h2>
          <p className="text-slate-500 font-medium mt-1">Review AI-generated orders and manage supplier communications.</p>
        </div>
        <div className="flex flex-wrap gap-3 items-center">
          <button onClick={fetchOrders}
            className="px-4 py-2.5 bg-white/80 backdrop-blur-md border border-slate-200 text-slate-700 rounded-xl text-sm font-bold hover:bg-slate-50 transition-colors shadow-sm flex items-center gap-2">
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={handleGenerateAI}
            disabled={generatingAI}
            className="px-5 py-2.5 bg-gradient-to-r from-primary-600 to-indigo-500 text-white rounded-xl text-sm font-bold hover:from-primary-500 hover:to-indigo-400 transition-all shadow-[0_8px_20px_rgba(99,102,241,0.3)] hover:shadow-[0_8px_25px_rgba(99,102,241,0.4)] hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
          >
            <Zap className="w-4 h-4 fill-white/20" />
            {generatingAI ? 'Running AI...' : 'Generate AI Orders'}
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-primary-600 to-indigo-700 p-8 rounded-[24px] shadow-lg shadow-indigo-500/20 text-white relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-48 h-48 bg-white/20 rounded-full blur-3xl -mr-16 -mt-16 group-hover:scale-110 transition-transform duration-700 pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-indigo-500/30 rounded-full blur-2xl -ml-10 -mb-10 pointer-events-none" />
          <div className="relative z-10">
            <h3 className="text-indigo-100 text-sm font-bold mb-2 uppercase tracking-wide">AI Generated POs</h3>
            <div className="flex items-end justify-between mt-4">
              {loading ? (
                <div className="h-12 w-16 bg-white/20 rounded-xl animate-pulse" />
              ) : (
                <span className="text-5xl font-extrabold tracking-tight">{aiCount}</span>
              )}
              <span className="text-xs font-bold bg-white/20 px-3 py-1.5 rounded-lg backdrop-blur-md border border-white/10 shadow-sm">Total Active</span>
            </div>
          </div>
        </div>

        <div className="glass-card p-8 rounded-[24px] relative overflow-hidden group">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-amber-500/20 blur-3xl rounded-full opacity-50 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
          <h3 className="text-slate-500 text-sm font-bold mb-2 uppercase tracking-wide">Pending Approval</h3>
          <div className="flex items-end justify-between mt-4">
            {loading ? (
              <div className="h-12 w-12 bg-slate-100/50 rounded-xl animate-pulse" />
            ) : (
              <span className="text-5xl font-extrabold text-slate-900 tracking-tight">{pendingCount}</span>
            )}
            <span className={clsx(
              "text-xs font-bold px-3 py-1.5 rounded-lg shadow-sm border",
              pendingCount > 0 ? "text-amber-700 bg-amber-100 border-amber-200" : "text-emerald-700 bg-emerald-100 border-emerald-200"
            )}>
              {pendingCount > 0 ? 'Action needed' : 'All clear'}
            </span>
          </div>
        </div>

        <div className="glass-card p-8 rounded-[24px] relative overflow-hidden group">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-emerald-500/20 blur-3xl rounded-full opacity-50 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
          <h3 className="text-slate-500 text-sm font-bold mb-2 uppercase tracking-wide">Total Order Value</h3>
          <div className="flex items-end justify-between mt-4">
            {loading ? (
              <div className="h-12 w-32 bg-slate-100/50 rounded-xl animate-pulse" />
            ) : (
              <span className="text-4xl font-extrabold text-slate-900 tracking-tight">${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            )}
            <span className="text-xs font-bold text-emerald-700 bg-emerald-100 border border-emerald-200 px-3 py-1.5 rounded-lg shadow-sm">All orders</span>
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="glass-card rounded-[24px] overflow-hidden flex flex-col border border-slate-200/50 shadow-sm">
        <div className="p-6 pb-4 border-b border-slate-100 bg-white/40 flex justify-between items-center">
          <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">Purchase Orders <span className="text-primary-600 bg-primary-50 px-2 py-0.5 rounded-md text-sm ml-2">{orders.length}</span></h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="py-4 px-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest">PO Number</th>
                <th className="py-4 px-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Supplier</th>
                <th className="py-4 px-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Details</th>
                <th className="py-4 px-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Status</th>
                <th className="py-4 px-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={5} className="px-6 py-5">
                      <div className="h-6 bg-slate-100/60 rounded-xl animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center justify-center">
                      <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mb-4 border border-slate-100">
                        <FileText className="w-8 h-8 text-slate-300" />
                      </div>
                      <p className="text-sm font-bold text-slate-900">No purchase orders yet.</p>
                      <p className="text-xs font-medium text-slate-500 mt-1">Click "Generate AI Orders" to get started!</p>
                    </div>
                  </td>
                </tr>
              ) : (
                orders.map(order => {
                  const isActing = actionState[order.id];
                  return (
                    <tr key={order.id} className="hover:bg-slate-50/80 transition-colors group">
                      <td className="py-5 px-6 whitespace-nowrap">
                        <div className="flex flex-col">
                          <span className="text-sm font-extrabold text-primary-600 hover:text-primary-700 cursor-pointer transition-colors">{order.po_number}</span>
                          <span className="text-xs font-semibold text-slate-400 mt-1 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {formatDate(order.created_at)}
                          </span>
                        </div>
                      </td>
                      <td className="py-5 px-6 whitespace-nowrap">
                        <div className="flex flex-col">
                          <span className="text-sm font-bold text-slate-900">{order.supplier?.name ?? '—'}</span>
                          <span className="text-xs mt-1 font-semibold">
                            {order.is_ai_generated ? (
                              <span className="inline-flex items-center gap-1 text-primary-600 bg-primary-50 px-2 py-0.5 rounded border border-primary-100">
                                <Zap className="w-3 h-3 fill-primary-600/20" /> AI Generated
                              </span>
                            ) : (
                              <span className="text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">Manual Order</span>
                            )}
                          </span>
                        </div>
                      </td>
                      <td className="py-5 px-6 whitespace-nowrap">
                        <div className="flex flex-col">
                          <span className="text-sm font-extrabold text-slate-800">${order.total_amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                          <span className="text-xs font-semibold text-slate-500 mt-1">{order.items.length} item(s)</span>
                        </div>
                      </td>
                      <td className="py-5 px-6 whitespace-nowrap">
                        <span className={clsx(
                          'inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold',
                          STATUS_STYLES[order.status] ?? 'bg-slate-100 text-slate-600 border border-slate-200 shadow-sm'
                        )}>
                          <StatusIcon status={order.status} />
                          {order.status}
                        </span>
                      </td>
                      <td className="py-5 px-6 whitespace-nowrap text-right">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          {order.status === 'Generated' && (
                            <button
                              onClick={() => handleSendEmail(order)}
                              disabled={!!isActing}
                              title="Send Email to Supplier"
                              className="p-2 text-primary-600 bg-white border border-primary-100 hover:bg-primary-50 hover:border-primary-200 rounded-xl shadow-sm transition-all disabled:opacity-50"
                            >
                              {isActing === 'email' ? (
                                <RefreshCw className="w-4 h-4 animate-spin" />
                              ) : (
                                <Mail className="w-4 h-4" />
                              )}
                            </button>
                          )}
                          <button
                            onClick={() => handleDownloadPDF(order)}
                            disabled={!!isActing}
                            title="Download PDF"
                            className="p-2 text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 rounded-xl shadow-sm transition-all disabled:opacity-50"
                          >
                            {isActing === 'pdf' ? (
                              <RefreshCw className="w-4 h-4 animate-spin" />
                            ) : (
                              <Download className="w-4 h-4" />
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
