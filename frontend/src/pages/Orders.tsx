import { useState, useEffect, useCallback } from 'react';
import { Mail, Download, Clock, CheckCircle2, XCircle, FileText, RefreshCw, Zap } from 'lucide-react';
import { clsx } from 'clsx';
import api, { type PurchaseOrder } from '../api/client';

const STATUS_STYLES: Record<string, string> = {
  'Generated':      'bg-slate-100 text-slate-700 border border-slate-200',
  'Sent via Email': 'bg-blue-50 text-blue-700 border border-blue-200',
  'Confirmed':      'bg-amber-50 text-amber-700 border border-amber-200',
  'Received':       'bg-emerald-50 text-emerald-700 border border-emerald-200',
  'Cancelled':      'bg-red-50 text-red-700 border border-red-200',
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
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 ease-out">
      {/* Notification */}
      {notification && (
        <div className={clsx(
          'fixed top-4 right-4 z-50 px-4 py-3 rounded-xl shadow-lg text-sm font-medium animate-in slide-in-from-top-2 duration-300',
          notification.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-800 border border-red-200'
        )}>
          {notification.msg}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Purchase Orders</h2>
          <p className="text-slate-500 mt-1">Review AI-generated orders and manage supplier communications.</p>
        </div>
        <div className="flex gap-3">
          <button onClick={fetchOrders}
            className="px-3 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors shadow-sm">
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={handleGenerateAI}
            disabled={generatingAI}
            className="px-4 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors shadow-md shadow-blue-500/20 flex items-center gap-2 disabled:opacity-60"
          >
            <Zap className="w-4 h-4" />
            {generatingAI ? 'Running AI...' : 'Generate AI Orders'}
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-6 rounded-2xl shadow-md text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10" />
          <h3 className="text-blue-100 text-sm font-medium mb-1">AI Generated POs</h3>
          <div className="flex items-end justify-between">
            {loading ? (
              <div className="h-10 w-12 bg-white/20 rounded-lg animate-pulse" />
            ) : (
              <span className="text-4xl font-bold">{aiCount}</span>
            )}
            <span className="text-sm font-medium bg-white/20 px-2 py-1 rounded-md backdrop-blur-sm">Total</span>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-slate-500 text-sm font-medium mb-1">Pending Approval</h3>
          <div className="flex items-end justify-between">
            {loading ? (
              <div className="h-9 w-8 bg-slate-100 rounded-lg animate-pulse" />
            ) : (
              <span className="text-3xl font-bold text-slate-800">{pendingCount}</span>
            )}
            <span className="text-sm font-medium text-amber-600 bg-amber-50 px-2 py-1 rounded-md">
              {pendingCount > 0 ? 'Action needed' : 'All clear'}
            </span>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-slate-500 text-sm font-medium mb-1">Total Order Value</h3>
          <div className="flex items-end justify-between">
            {loading ? (
              <div className="h-9 w-28 bg-slate-100 rounded-lg animate-pulse" />
            ) : (
              <span className="text-3xl font-bold text-slate-800">${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            )}
            <span className="text-sm font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">All orders</span>
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
          <h3 className="font-semibold text-slate-800">Purchase Orders ({orders.length})</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">PO Number</th>
                <th className="py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Supplier</th>
                <th className="py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Details</th>
                <th className="py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Actions</th>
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
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                    No purchase orders yet. Click "Generate AI Orders" to get started!
                  </td>
                </tr>
              ) : (
                orders.map(order => {
                  const isActing = actionState[order.id];
                  return (
                    <tr key={order.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="py-4 px-6 whitespace-nowrap">
                        <div className="flex flex-col">
                          <span className="text-sm font-bold text-blue-600">{order.po_number}</span>
                          <span className="text-xs text-slate-400 mt-0.5">{formatDate(order.created_at)}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6 whitespace-nowrap">
                        <div className="flex flex-col">
                          <span className="text-sm font-semibold text-slate-800">{order.supplier?.name ?? '—'}</span>
                          <span className="text-xs mt-0.5">
                            {order.is_ai_generated ? (
                              <span className="inline-flex items-center gap-1 text-indigo-600">
                                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" /> AI Generated
                              </span>
                            ) : (
                              <span className="text-slate-400">Manual Order</span>
                            )}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-6 whitespace-nowrap">
                        <div className="flex flex-col">
                          <span className="text-sm font-semibold text-slate-700">${order.total_amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                          <span className="text-xs text-slate-500 mt-0.5">{order.items.length} item(s)</span>
                        </div>
                      </td>
                      <td className="py-4 px-6 whitespace-nowrap">
                        <span className={clsx(
                          'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium',
                          STATUS_STYLES[order.status] ?? 'bg-slate-100 text-slate-600'
                        )}>
                          <StatusIcon status={order.status} />
                          {order.status}
                        </span>
                      </td>
                      <td className="py-4 px-6 whitespace-nowrap text-right">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          {order.status === 'Generated' && (
                            <button
                              onClick={() => handleSendEmail(order)}
                              disabled={!!isActing}
                              title="Send Email to Supplier"
                              className="p-1.5 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors disabled:opacity-50"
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
                            className="p-1.5 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors disabled:opacity-50"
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
