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
  const COLORS = ['#3b82f6','#6366f1','#8b5cf6','#ec4899','#f59e0b','#10b981','#14b8a6'];

  // Stock health bar chart
  const stockItems = products.slice(0, 10);

  const totalProducts = products.length;
  const inStock = products.filter(p => p.status === 'In Stock').length;
  const lowStock = products.filter(p => p.status === 'Low Stock').length;
  const critical = products.filter(p => p.status === 'Critical').length;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 ease-out">
      <div>
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Analytics</h2>
        <p className="text-slate-500 mt-1">Inventory health, sales trends, and category breakdowns.</p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Products', value: totalProducts, icon: Package, color: 'text-blue-600', bg: 'bg-blue-50', trend: null },
          { label: 'In Stock',       value: inStock,       icon: TrendingUp,  color: 'text-emerald-600', bg: 'bg-emerald-50', trend: 'up' },
          { label: 'Low Stock',      value: lowStock,      icon: TrendingDown, color: 'text-amber-600', bg: 'bg-amber-50', trend: 'down' },
          { label: 'Critical',       value: critical,      icon: ShoppingCart, color: 'text-red-600', bg: 'bg-red-50', trend: 'down' },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex items-center gap-4">
            <div className={`w-11 h-11 rounded-xl ${kpi.bg} flex items-center justify-center flex-shrink-0`}>
              <kpi.icon className={`w-5 h-5 ${kpi.color}`} />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
              {loading ? (
                <div className="h-7 w-12 bg-slate-100 rounded animate-pulse mt-1" />
              ) : (
                <p className="text-2xl font-bold text-slate-800">{kpi.value}</p>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Trend */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <h3 className="text-base font-bold text-slate-800 mb-4">Monthly Sales Revenue</h3>
          <div className="h-64 relative">
            {loading ? (
              <div className="w-full h-full bg-slate-50 rounded-xl animate-pulse" />
            ) : (
              <Line
                options={{ ...baseChartOpts, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, border: { display: false }, grid: { color: 'rgba(0,0,0,0.04)' } }, x: { border: { display: false }, grid: { display: false } } } }}
                data={{
                  labels: salesData.labels,
                  datasets: [{
                    fill: true,
                    data: salesData.values,
                    borderColor: '#3b82f6',
                    backgroundColor: 'rgba(59,130,246,0.08)',
                    tension: 0.4,
                    pointRadius: 4,
                    pointBackgroundColor: '#fff',
                    pointBorderColor: '#3b82f6',
                    pointBorderWidth: 2,
                  }],
                }}
              />
            )}
          </div>
        </div>

        {/* Category Distribution */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <h3 className="text-base font-bold text-slate-800 mb-4">Category Breakdown</h3>
          <div className="h-48 relative flex items-center justify-center">
            {loading || catLabels.length === 0 ? (
              <div className="w-40 h-40 bg-slate-50 rounded-full animate-pulse" />
            ) : (
              <Doughnut
                options={{ ...baseChartOpts, cutout: '65%', plugins: { legend: { display: false } } }}
                data={{
                  labels: catLabels,
                  datasets: [{
                    data: catValues,
                    backgroundColor: COLORS,
                    borderWidth: 0,
                    hoverOffset: 4,
                  }],
                }}
              />
            )}
          </div>
          <div className="mt-4 space-y-1.5">
            {catLabels.slice(0, 5).map((cat, i) => (
              <div key={cat} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: COLORS[i % COLORS.length] }} />
                  <span className="text-slate-600">{cat}</span>
                </div>
                <span className="font-semibold text-slate-700">{categoryCount[cat]}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stock Levels Bar Chart */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
        <h3 className="text-base font-bold text-slate-800 mb-4">Current Stock Levels (Top 10 Products)</h3>
        <div className="h-64 relative">
          {loading ? (
            <div className="w-full h-full bg-slate-50 rounded-xl animate-pulse" />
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
                      p.status === 'Critical' ? 'rgba(239,68,68,0.7)' :
                      p.status === 'Low Stock' ? 'rgba(245,158,11,0.7)' :
                      'rgba(59,130,246,0.7)'
                    ),
                    borderRadius: 6,
                    borderSkipped: false,
                  },
                  {
                    label: 'Reorder Level',
                    data: stockItems.map((p) => p.reorder_level),
                    backgroundColor: 'rgba(0,0,0,0)',
                    borderColor: 'rgba(100,116,139,0.5)',
                    borderWidth: 2,
                    borderDash: [4, 4],
                    type: 'line' as const,
                    pointRadius: 0,
                  },
                ],
              }}
            />
          )}
        </div>
        <div className="flex items-center gap-6 mt-3 text-xs text-slate-500">
          <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-blue-500/70" /> In Stock</div>
          <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-amber-500/70" /> Low Stock</div>
          <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-red-500/70" /> Critical</div>
          <div className="flex items-center gap-1.5"><span className="w-6 h-0.5 border-t-2 border-dashed border-slate-400" /> Reorder Level</div>
        </div>
      </div>
    </div>
  );
}
