import { useState, useEffect, useCallback } from 'react';
import { Search, Filter, Plus, AlertCircle, RefreshCw, X, ScanBarcode, Package } from 'lucide-react';
import { clsx } from 'clsx';
import api, { type Product, type ProductCreate } from '../api/client';
import BarcodeScanner from '../components/BarcodeScanner';
import { motion, AnimatePresence } from 'framer-motion';

const STATUS_COLORS: Record<string, string> = {
  'In Stock':     'bg-[#52ab98]/15 text-[#2b6777] border border-[#52ab98]/30 font-bold',
  'Low Stock':    'bg-amber-50 text-amber-700 border border-amber-200 font-bold',
  'Critical':     'bg-rose-50 text-rose-700 border border-rose-200 font-bold',
  'Out of Stock': 'bg-slate-100 text-slate-500 border border-slate-200',
};

function AddProductModal({
  categories,
  onClose,
  onSave,
}: {
  categories: string[];
  onClose: () => void;
  onSave: (data: ProductCreate) => Promise<void>;
}) {
  const [form, setForm] = useState<ProductCreate>({
    name: '', category: '', stock: 0, reorder_level: 10, unit_price: 0,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.category.trim()) {
      setError('Name and category are required.');
      return;
    }
    setSaving(true);
    try {
      await onSave(form);
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to add product');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        transition={{ duration: 0.2 }}
        className="bg-white border border-[#c8d8e4] rounded-2xl shadow-2xl w-full max-w-md p-7 relative overflow-hidden"
      >
        <button onClick={onClose} className="absolute top-5 right-5 w-8 h-8 flex items-center justify-center bg-slate-100 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-full transition-colors">
          <X className="w-4 h-4" />
        </button>

        <h3 className="text-lg font-bold text-[#2b6777] mb-5 tracking-tight flex items-center gap-2">
          <Plus className="w-5 h-5 text-[#52ab98]" />
          Add New Product
        </h3>

        {error && (
          <div className="mb-4 p-3.5 bg-rose-50 text-rose-600 text-xs font-semibold rounded-xl border border-rose-100 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">Product Name *</label>
            <input
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:bg-white focus:outline-none focus:border-[#2b6777] transition-all placeholder-slate-400"
              value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Paracetamol 500mg"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">Category *</label>
            <input
              list="category-list"
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:bg-white focus:outline-none focus:border-[#2b6777] transition-all placeholder-slate-400"
              value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
              placeholder="e.g. Medicine"
            />
            <datalist id="category-list">
              {categories.map(c => <option key={c} value={c} />)}
            </datalist>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1 uppercase tracking-wider">Stock</label>
              <input type="number" min={0}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:bg-white focus:outline-none focus:border-[#2b6777] transition-all"
                value={form.stock} onChange={e => setForm(f => ({ ...f, stock: Number(e.target.value) }))}
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1 uppercase tracking-wider">Min Level</label>
              <input type="number" min={1}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:bg-white focus:outline-none focus:border-[#2b6777] transition-all"
                value={form.reorder_level} onChange={e => setForm(f => ({ ...f, reorder_level: Number(e.target.value) }))}
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1 uppercase tracking-wider">Price (₹)</label>
              <input type="number" min={0} step="0.01"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:bg-white focus:outline-none focus:border-[#2b6777] transition-all"
                value={form.unit_price} onChange={e => setForm(f => ({ ...f, unit_price: Number(e.target.value) }))}
              />
            </div>
          </div>

          <div className="flex gap-3 pt-3 border-t border-slate-100">
            <button type="button" onClick={onClose}
              className="flex-1 py-2.5 bg-slate-100 border border-slate-200 text-slate-600 rounded-xl text-xs font-bold hover:bg-slate-200 transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={saving}
              className="flex-1 py-2.5 bg-[#2b6777] text-white rounded-xl text-xs font-bold hover:bg-[#245866] transition-all disabled:opacity-70 shadow-md">
              {saving ? 'Saving...' : 'Add Product'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export default function Inventory() {
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [categories, setCategories] = useState<string[]>([]);
  const [page, setPage] = useState(0);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const limit = 12;

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 350);
    return () => clearTimeout(t);
  }, [search]);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.inventory.list({
        skip: page * limit, limit,
        search: debouncedSearch || undefined,
        category: categoryFilter || undefined,
      });
      setProducts(res.items);
      setTotal(res.total);
    } catch (err) {
      console.error('Inventory fetch failed:', err);
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, categoryFilter]);

  // Fetch categories once
  useEffect(() => {
    api.inventory.stats().then(s => setCategories(s.categories)).catch(() => {});
  }, []);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);
  useEffect(() => { setPage(0); }, [debouncedSearch, categoryFilter]);

  const handleAddProduct = async (data: ProductCreate) => {
    await api.inventory.create(data);
    fetchProducts();
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <AnimatePresence>
        {showAddModal && (
          <AddProductModal
            categories={categories}
            onClose={() => setShowAddModal(false)}
            onSave={handleAddProduct}
          />
        )}
      </AnimatePresence>

      {showScanner && (
        <BarcodeScanner 
          onScan={(text) => setSearch(text)}
          onClose={() => setShowScanner(false)}
        />
      )}

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-[#2b6777] tracking-tight">Inventory Management</h2>
          <p className="text-slate-500 font-medium text-sm mt-1">
            {total.toLocaleString()} product{total !== 1 ? 's' : ''} in store catalog
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button onClick={fetchProducts}
            className="px-4 py-2.5 bg-white border border-[#c8d8e4] text-[#2b6777] rounded-xl text-xs font-bold hover:bg-slate-50 transition-all shadow-sm flex items-center gap-2">
            <RefreshCw className={`w-3.5 h-3.5 text-[#2b6777] ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>

          <button onClick={() => setShowAddModal(true)}
            className="px-5 py-2.5 bg-[#2b6777] hover:bg-[#245866] text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-2 active:scale-98">
            <Plus className="w-4 h-4" />
            Add Product
          </button>
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-white border border-[#c8d8e4]/70 rounded-2xl overflow-hidden flex flex-col shadow-md">
        {/* Toolbar */}
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50">
          <div className="relative w-full sm:w-96 group">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-slate-400 group-focus-within:text-[#2b6777] transition-colors" />
            </div>
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by product name or code..."
              className="block w-full pl-10 pr-11 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#2b6777] transition-all"
            />
            <button 
              onClick={() => setShowScanner(true)}
              className="absolute inset-y-0 right-1 flex items-center justify-center w-7 h-7 my-auto text-slate-400 hover:text-[#2b6777] hover:bg-slate-100 rounded-lg transition-colors"
              title="Scan Barcode"
            >
              <ScanBarcode className="h-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Filter className="w-3.5 h-3.5 text-slate-400 group-focus-within:text-[#2b6777] transition-colors" />
              </div>
              <select
                value={categoryFilter}
                onChange={e => setCategoryFilter(e.target.value)}
                className="pl-9 pr-7 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:border-[#2b6777] transition-all appearance-none cursor-pointer"
              >
                <option value="">All Categories</option>
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="py-3.5 px-6 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Product Details</th>
                <th className="py-3.5 px-6 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Category</th>
                <th className="py-3.5 px-6 text-[10px] font-bold text-slate-500 uppercase tracking-wider text-right">Stock</th>
                <th className="py-3.5 px-6 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="py-3.5 px-6 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Supplier</th>
                <th className="py-3.5 px-6 text-[10px] font-bold text-slate-500 uppercase tracking-wider text-right">Unit Price</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={6} className="px-6 py-4">
                      <div className="h-5 bg-slate-100 rounded-lg animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center justify-center">
                      <Package className="w-7 h-7 text-slate-400 mb-2" />
                      <p className="text-xs font-bold text-[#2b6777]">No products found</p>
                      <p className="text-[11px] font-medium text-slate-400 mt-0.5">Try adjusting your search or filters.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                products.map(item => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors group">
                    <td className="py-3.5 px-6 whitespace-nowrap">
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-slate-800 group-hover:text-[#2b6777] transition-colors">{item.name}</span>
                        <span className="text-[11px] font-mono text-slate-400 mt-0.5">{item.product_code}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-6 whitespace-nowrap">
                      <span className="inline-flex text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-[#c8d8e4]/30 text-[#2b6777] border border-[#c8d8e4]">{item.category}</span>
                    </td>
                    <td className="py-3.5 px-6 whitespace-nowrap text-right">
                      <div className="flex flex-col items-end">
                        <span className={clsx(
                          'text-xs font-bold',
                          item.stock < item.reorder_level ? 'text-rose-600' : 'text-slate-800'
                        )}>
                          {item.stock}
                        </span>
                        <span className="text-[10px] font-medium text-slate-400">Min: {item.reorder_level}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-6 whitespace-nowrap">
                      <span className={clsx(
                        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold',
                        STATUS_COLORS[item.status] ?? 'bg-slate-100 text-slate-600'
                      )}>
                        {item.status !== 'In Stock' && <AlertCircle className="w-3.5 h-3.5" />}
                        {item.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-6 whitespace-nowrap">
                      <span className="text-xs font-medium text-slate-600">{item.supplier?.name ?? '—'}</span>
                    </td>
                    <td className="py-3.5 px-6 whitespace-nowrap text-right">
                      <span className="text-xs font-bold text-[#2b6777]">₹{item.unit_price.toFixed(2)}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="p-4 border-t border-slate-100 flex items-center justify-between bg-slate-50">
          <span className="text-xs font-medium text-slate-500">
            Showing <span className="font-bold text-[#2b6777]">{page * limit + 1}</span> to <span className="font-bold text-[#2b6777]">{Math.min((page + 1) * limit, total)}</span> of <span className="font-bold text-[#2b6777]">{total.toLocaleString()}</span> products
          </span>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setPage(p => Math.max(0, p - 1))}
              disabled={page === 0}
              className="px-3.5 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Previous
            </button>
            <span className="text-xs font-semibold text-[#2b6777] bg-[#c8d8e4]/30 px-2.5 py-1 rounded-md border border-[#c8d8e4]">{page + 1} / {totalPages || 1}</span>
            <button
              onClick={() => setPage(p => p + 1)}
              disabled={page >= totalPages - 1}
              className="px-3.5 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
