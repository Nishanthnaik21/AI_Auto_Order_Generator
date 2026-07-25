import { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement,
  PointElement, LineElement,
  Title, Tooltip, Legend, Filler, ArcElement,
} from 'chart.js';
import { Bar, Line, Doughnut } from 'react-chartjs-2';
import { TrendingUp, TrendingDown, Package, ShoppingCart } from 'lucide-react';
import api, { type Product } from '../api/client';

ChartJS.register(
  CategoryScale, LinearScale, BarElement,
  PointElement, LineElement,
  Title, Tooltip, Legend, Filler, ArcElement,
);

const baseChartOpts = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
};

export default function Analytics() {
  const [products, setProducts] = useState<Product[]>([]);
  const [salesData, setSalesData] = useState<{ labels: string[]; values: number[] }>({ labels: [], values: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.inventory.list({ limit: 100 }),
      api.dashboard.salesChart(7),
    ]).then(([inv, chart]) => {
      setProducts(inv.items);
      setSalesData(chart);
    }).finally(() => setLoading(false));
  }, []);

  // Category distribution for doughnut
  const categoryCount: Record<string, number> = {};
  products.forEach((p) => {
    categoryCount[p.category] = (categoryCount[p.category] ?? 0) + 1;
  });
  const catLabels = Object.keys(categoryCount);
  const catValues = Object.values(categoryCount);
  const COLORS = ['#6366f1', '#a855f7', '#ec4899', '#f43f5e', '#f59e0b', '#10b981', '#06b6d4'];

  // Stock health bar chart
  const stockItems = products.slice(0, 10);

  const totalProducts = products.length;
  const inStock = products.filter(p => p.status === 'In Stock').length;
  const lowStock = products.filter(p => p.status === 'Low Stock').length;
  const critical = products.filter(p => p.status === 'Critical').length;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700 ease-out">
      <div>
        <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Analytics</h2>
        <p className="text-slate-500 font-medium mt-1">Inventory health, sales trends, and category breakdowns.</p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {[
          { label: 'Total Products', value: totalProducts, icon: Package, color: 'text-primary-600', bg: 'bg-primary-50' },
          { label: 'In Stock',       value: inStock,       icon: TrendingUp,  color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Low Stock',      value: lowStock,      icon: TrendingDown, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Critical',       value: critical,      icon: ShoppingCart, color: 'text-rose-600', bg: 'bg-rose-50' },
        ].map((kpi) => (
          <div key={kpi.label} className="glass-card rounded-[24px] p-6 flex items-center gap-5 relative overflow-hidden group">
            <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full blur-2xl opacity-50 ${kpi.bg.replace('50', '200')} group-hover:scale-150 transition-transform duration-700 pointer-events-none`} />
            <div className={`w-14 h-14 rounded-2xl ${kpi.bg} flex items-center justify-center flex-shrink-0 shadow-inner z-10`}>
              <kpi.icon className={`w-6 h-6 ${kpi.color}`} />
            </div>
            <div className="z-10">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">{kpi.label}</p>
              {loading ? (
                <div className="h-8 w-16 bg-slate-100/60 rounded-xl animate-pulse mt-1.5" />
              ) : (
                <p className="text-3xl font-extrabold text-slate-900 tracking-tight mt-0.5">{kpi.value}</p>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Trend */}
        <div className="lg:col-span-2 glass-card rounded-[24px] p-8 flex flex-col relative overflow-hidden">
          <div className="flex items-center justify-between mb-8 z-10">
            <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">Monthly Sales Revenue</h3>
          </div>
          <div className="h-[300px] relative z-10">
            {loading ? (
              <div className="w-full h-full bg-slate-100/50 rounded-2xl animate-pulse" />
            ) : (
              <Line
                options={{
                  ...baseChartOpts,
                  plugins: { legend: { display: false } },
                  scales: {
                    y: { beginAtZero: true, border: { display: false }, grid: { color: 'rgba(0,0,0,0.04)' } },
                    x: { border: { display: false }, grid: { display: false } }
                  }
                }}
                data={{
                  labels: salesData.labels,
                  datasets: [{
                    fill: true,
                    data: salesData.values,
                    borderColor: '#6366f1',
                    backgroundColor: (context: any) => {
                      const ctx = context.chart.ctx;
                      const gradient = ctx.createLinearGradient(0, 0, 0, 300);
                      gradient.addColorStop(0, 'rgba(99, 102, 241, 0.25)');
                      gradient.addColorStop(1, 'rgba(99, 102, 241, 0.0)');
                      return gradient;
                    },
                    tension: 0.4,
                    pointRadius: 4,
                    pointHoverRadius: 6,
                    pointBackgroundColor: '#ffffff',
                    pointBorderColor: '#6366f1',
                    pointBorderWidth: 2,
                    borderWidth: 3,
                  }],
                }}
              />
            )}
          </div>
        </div>

        {/* Category Distribution */}
        <div className="glass-card rounded-[24px] p-8 flex flex-col relative overflow-hidden">
          <h3 className="text-xl font-extrabold text-slate-900 tracking-tight mb-8 z-10">Category Breakdown</h3>
          <div className="h-48 relative flex items-center justify-center z-10">
            {loading || catLabels.length === 0 ? (
              <div className="w-44 h-44 bg-slate-100/50 rounded-full animate-pulse" />
            ) : (
              <Doughnut
                options={{ ...baseChartOpts, cutout: '70%', plugins: { legend: { display: false } } }}
                data={{
                  labels: catLabels,
                  datasets: [{
                    data: catValues,
                    backgroundColor: COLORS,
                    borderWidth: 0,
                    hoverOffset: 6,
                  }],
                }}
              />
            )}
          </div>
          <div className="mt-8 space-y-3 z-10">
            {catLabels.slice(0, 5).map((cat, i) => (
              <div key={cat} className="flex items-center justify-between text-sm bg-white/40 px-3 py-2 rounded-xl">
                <div className="flex items-center gap-3">
                  <span className="w-3 h-3 rounded-full flex-shrink-0 shadow-sm" style={{ background: COLORS[i % COLORS.length] }} />
                  <span className="font-bold text-slate-700">{cat}</span>
                </div>
                <span className="font-extrabold text-slate-900">{categoryCount[cat]}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stock Levels Bar Chart */}
      <div className="glass-card rounded-[24px] p-8 flex flex-col relative overflow-hidden">
        <h3 className="text-xl font-extrabold text-slate-900 tracking-tight mb-8 z-10">Current Stock Levels (Top 10 Products)</h3>
        <div className="h-72 relative z-10">
          {loading ? (
            <div className="w-full h-full bg-slate-100/50 rounded-2xl animate-pulse" />
          ) : (
            <Bar
              options={{
                ...baseChartOpts,
                scales: {
                  y: { beginAtZero: true, border: { display: false }, grid: { color: 'rgba(0,0,0,0.04)' } },
                  x: { border: { display: false }, grid: { display: false } },
                },
              }}
              data={{
                labels: stockItems.map((p) => p.name.length > 20 ? p.name.slice(0, 18) + '…' : p.name),
                datasets: [
                  {
                    label: 'Current Stock',
                    data: stockItems.map((p) => p.stock),
                    backgroundColor: stockItems.map((p) =>
                      p.status === 'Critical' ? 'rgba(244, 63, 94, 0.85)' : // rose
                      p.status === 'Low Stock' ? 'rgba(245, 158, 11, 0.85)' : // amber
                      'rgba(99, 102, 241, 0.85)' // primary
                    ),
                    borderRadius: 8,
                    borderSkipped: false,
                  },
                  {
                    label: 'Reorder Level',
                    data: stockItems.map((p) => p.reorder_level),
                    backgroundColor: 'rgba(0,0,0,0)',
                    borderColor: 'rgba(148, 163, 184, 0.6)',
                    borderWidth: 2,
                    borderDash: [5, 5],
                    type: 'line' as const,
                    pointRadius: 0,
                  },
                ],
              }}
            />
          )}
        </div>
        <div className="flex items-center flex-wrap gap-6 mt-6 text-xs font-bold text-slate-500 z-10">
          <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-primary-500 shadow-sm" /> IN STOCK</div>
          <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-amber-500 shadow-sm" /> LOW STOCK</div>
          <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-rose-500 shadow-sm" /> CRITICAL</div>
          <div className="flex items-center gap-2"><span className="w-8 h-0.5 border-t-2 border-dashed border-slate-400" /> REORDER LEVEL</div>
        </div>
      </div>
    </div>
  );
}
