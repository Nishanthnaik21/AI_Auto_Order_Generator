import { useState, useEffect, useCallback } from 'react';
import { Search, Filter, Plus, AlertCircle, ArrowUpDown, RefreshCw, X, ScanBarcode } from 'lucide-react';
import { clsx } from 'clsx';
import api, { type Product, type ProductCreate } from '../api/client';
import BarcodeScanner from '../components/BarcodeScanner';

const STATUS_COLORS: Record<string, string> = {
  'In Stock':     'bg-emerald-50 text-emerald-600 border border-emerald-100',
  'Low Stock':    'bg-amber-50 text-amber-600 border border-amber-100',
  'Critical':     'bg-rose-50 text-rose-600 border border-rose-100',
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white rounded-[24px] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] w-full max-w-md p-8 relative animate-in zoom-in-95 duration-300">
        <button onClick={onClose} className="absolute top-5 right-5 w-8 h-8 flex items-center justify-center bg-slate-50 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors">
          <X className="w-4 h-4" />
        </button>
        <h3 className="text-xl font-extrabold text-slate-900 mb-6 tracking-tight">Add New Product</h3>
        {error && (
          <div className="mb-5 p-4 bg-rose-50 text-rose-600 text-sm font-semibold rounded-xl border border-rose-100 flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">Product Name *</label>
            <input
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all placeholder-slate-400"
              value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Paracetamol 500mg"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">Category *</label>
            <input
              list="category-list"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all placeholder-slate-400"
              value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
              placeholder="e.g. Medicine"
            />
            <datalist id="category-list">
              {categories.map(c => <option key={c} value={c} />)}
            </datalist>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">Stock</label>
              <input type="number" min={0}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all"
                value={form.stock} onChange={e => setForm(f => ({ ...f, stock: Number(e.target.value) }))}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">Min. Level</label>
              <input type="number" min={1}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all"
                value={form.reorder_level} onChange={e => setForm(f => ({ ...f, reorder_level: Number(e.target.value) }))}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">Price ($)</label>
              <input type="number" min={0} step="0.01"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all"
                value={form.unit_price} onChange={e => setForm(f => ({ ...f, unit_price: Number(e.target.value) }))}
              />
            </div>
          </div>
          <div className="flex gap-3 pt-4 border-t border-slate-100">
            <button type="button" onClick={onClose}
              className="flex-1 py-3 bg-white border-2 border-slate-100 text-slate-600 rounded-xl text-sm font-bold hover:bg-slate-50 transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={saving}
              className="flex-1 py-3 bg-primary-600 text-white rounded-xl text-sm font-bold hover:bg-primary-700 transition-all disabled:opacity-70 shadow-[0_4px_14px_rgba(99,102,241,0.39)]">
              {saving ? 'Saving...' : 'Add Product'}
            </button>
          </div>
        </form>
      </div>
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
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-700 ease-out">
      {showAddModal && (
        <AddProductModal
          categories={categories}
          onClose={() => setShowAddModal(false)}
          onSave={handleAddProduct}
        />
      )}

      {showScanner && (
        <BarcodeScanner 
          onScan={(text) => {
            setSearch(text);
          }}
          onClose={() => setShowScanner(false)}
        />
      )}

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Inventory Management</h2>
          <p className="text-slate-500 font-medium mt-1">
            {total.toLocaleString()} product{total !== 1 ? 's' : ''} in your store
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button onClick={fetchProducts}
            className="px-4 py-2.5 bg-white/80 backdrop-blur-md border border-slate-200 text-slate-600 rounded-xl text-sm font-bold hover:bg-slate-50 hover:text-slate-900 transition-colors shadow-sm flex items-center gap-2">
            <RefreshCw className="w-4 h-4" />
          </button>
          <button onClick={() => setShowAddModal(true)}
            className="px-5 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-bold hover:bg-primary-700 transition-all shadow-[0_4px_14px_rgba(99,102,241,0.39)] flex items-center gap-2 active:scale-95">
            <Plus className="w-4 h-4" />
            Add Product
          </button>
        </div>
      </div>

      <div className="glass-card rounded-[24px] overflow-hidden flex flex-col border border-slate-200/50 shadow-sm">
        {/* Toolbar */}
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/40">
          <div className="relative w-full sm:w-96 group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-slate-400 group-focus-within:text-primary-500 transition-colors" />
            </div>
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search products..."
              className="block w-full pl-11 pr-12 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all"
            />
            <button 
              onClick={() => setShowScanner(true)}
              className="absolute inset-y-0 right-1.5 flex items-center justify-center w-8 h-8 my-auto text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
              title="Scan Barcode"
            >
              <ScanBarcode className="h-4 w-4" />
            </button>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Filter className="w-4 h-4 text-slate-400 group-focus-within:text-primary-500 transition-colors" />
              </div>
              <select
                value={categoryFilter}
                onChange={e => setCategoryFilter(e.target.value)}
                className="pl-10 pr-8 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all appearance-none cursor-pointer"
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
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="py-4 px-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                  <div className="flex items-center gap-2 cursor-pointer hover:text-primary-600 transition-colors w-fit">
                    Product Details <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-4 px-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Category</th>
                <th className="py-4 px-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-right">Stock</th>
                <th className="py-4 px-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Status</th>
                <th className="py-4 px-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Supplier</th>
                <th className="py-4 px-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-right">Unit Price</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={6} className="px-6 py-5">
                      <div className="h-6 bg-slate-100/60 rounded-xl animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center justify-center">
                      <Search className="w-8 h-8 text-slate-300 mb-3" />
                      <p className="text-sm font-bold text-slate-600">No products found</p>
                      <p className="text-xs font-medium text-slate-400 mt-1">Try adjusting your search or filters.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                products.map(item => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors group">
                    <td className="py-4 px-6 whitespace-nowrap">
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-slate-900 group-hover:text-primary-600 transition-colors">{item.name}</span>
                        <span className="text-xs font-medium text-slate-500">{item.product_code}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6 whitespace-nowrap">
                      <span className="inline-flex text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600">{item.category}</span>
                    </td>
                    <td className="py-4 px-6 whitespace-nowrap text-right">
                      <div className="flex flex-col items-end">
                        <span className={clsx(
                          'text-sm font-extrabold',
                          item.stock < item.reorder_level ? 'text-rose-600' : 'text-slate-900'
                        )}>
                          {item.stock}
                        </span>
                        <span className="text-[10px] font-semibold text-slate-400 uppercase">Min: {item.reorder_level}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6 whitespace-nowrap">
                      <span className={clsx(
                        'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold shadow-sm',
                        STATUS_COLORS[item.status] ?? 'bg-slate-100 text-slate-600 border border-slate-200'
                      )}>
                        {item.status !== 'In Stock' && <AlertCircle className="w-3.5 h-3.5" />}
                        {item.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 whitespace-nowrap">
                      <span className="text-sm font-medium text-slate-600">{item.supplier?.name ?? '—'}</span>
                    </td>
                    <td className="py-4 px-6 whitespace-nowrap text-right">
                      <span className="text-sm font-bold text-slate-700">${item.unit_price.toFixed(2)}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="p-4 border-t border-slate-100 flex items-center justify-between bg-white/40">
          <span className="text-sm font-medium text-slate-500">
            Showing <span className="font-bold text-slate-900">{page * limit + 1}</span> to <span className="font-bold text-slate-900">{Math.min((page + 1) * limit, total)}</span> of <span className="font-bold text-slate-900">{total.toLocaleString()}</span> products
          </span>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setPage(p => Math.max(0, p - 1))}
              disabled={page === 0}
              className="px-4 py-2 border border-slate-200 rounded-xl text-sm font-bold text-slate-600 bg-white hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
            >
              Previous
            </button>
            <span className="text-sm font-bold text-slate-500 bg-slate-100 px-3 py-1.5 rounded-lg">{page + 1} / {totalPages || 1}</span>
            <button
              onClick={() => setPage(p => p + 1)}
              disabled={page >= totalPages - 1}
              className="px-4 py-2 border border-slate-200 rounded-xl text-sm font-bold text-slate-600 bg-white hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
