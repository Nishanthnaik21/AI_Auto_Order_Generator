import { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement,
  PointElement, LineElement,
  Title, Tooltip, Legend, Filler, ArcElement,
} from 'chart.js';
import { Bar, Line, Doughnut } from 'react-chartjs-2';
import { TrendingUp, TrendingDown, Package, ShoppingCart, BarChart3, PieChart } from 'lucide-react';
import api, { type Product } from '../api/client';
import { motion } from 'framer-motion';

ChartJS.register(
  CategoryScale, LinearScale, BarElement,
  PointElement, LineElement,
  Title, Tooltip, Legend, Filler, ArcElement
);

const cleanChartOpts = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: '#2b6777',
      titleColor: '#ffffff',
      bodyColor: '#c8d8e4',
      borderColor: '#2b6777',
      borderWidth: 1,
      padding: 12,
      cornerRadius: 10,
    },
  },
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
  const COLORS = ['#2b6777', '#52ab98', '#a4c2d6', '#3b82f6', '#f59e0b', '#ec4899', '#8b5cf6'];

  // Stock health bar chart
  const stockItems = products.slice(0, 10);

  const totalProducts = products.length;
  const inStock = products.filter(p => p.status === 'In Stock').length;
  const lowStock = products.filter(p => p.status === 'Low Stock').length;
  const critical = products.filter(p => p.status === 'Critical').length;

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Title Header */}
      <div>
        <h2 className="text-3xl font-extrabold text-[#2b6777] tracking-tight">Analytics Overview</h2>
        <p className="text-slate-500 font-medium text-sm mt-1">
          Comprehensive inventory health, revenue trajectories, and category distribution analytics.
        </p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {[
          { label: 'Total Products', value: totalProducts, icon: Package, color: 'text-[#2b6777]', bg: 'bg-[#c8d8e4]/30', border: 'border-[#c8d8e4]' },
          { label: 'In Stock',       value: inStock,       icon: TrendingUp,  color: 'text-[#52ab98]', bg: 'bg-[#52ab98]/15', border: 'border-[#52ab98]/30' },
          { label: 'Low Stock',      value: lowStock,      icon: TrendingDown, color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-200' },
          { label: 'Critical Alert', value: critical,      icon: ShoppingCart, color: 'text-rose-600', bg: 'bg-rose-50', border: 'border-rose-200' },
        ].map((kpi, idx) => (
          <motion.div
            key={kpi.label}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: idx * 0.05 }}
            className={`card-3d bg-white rounded-2xl p-5 flex items-center gap-4 border border-[#c8d8e4]/70 shadow-md relative overflow-hidden group`}
          >
            <div className={`w-12 h-12 rounded-xl ${kpi.bg} border ${kpi.border} flex items-center justify-center flex-shrink-0 shadow-inner group-hover:scale-105 transition-transform duration-200`}>
              <kpi.icon className={`w-5 h-5 ${kpi.color}`} />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{kpi.label}</p>
              {loading ? (
                <div className="h-7 w-16 bg-slate-100 rounded-lg animate-pulse mt-1" />
              ) : (
                <p className="text-2xl font-extrabold text-[#2b6777] tracking-tight mt-0.5">{kpi.value}</p>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Trend */}
        <div className="lg:col-span-2 bg-white border border-[#c8d8e4]/70 rounded-2xl p-6 flex flex-col relative overflow-hidden shadow-md">
          <div className="flex items-center justify-between mb-6 z-10">
            <h3 className="text-lg font-bold text-[#2b6777] tracking-tight flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#52ab98]" />
              Monthly Sales Revenue
            </h3>
          </div>
          <div className="h-[290px] relative z-10">
            {loading ? (
              <div className="w-full h-full bg-slate-100 rounded-xl animate-pulse" />
            ) : (
              <Line
                options={{
                  ...cleanChartOpts,
                  scales: {
                    y: { beginAtZero: true, border: { display: false }, grid: { color: 'rgba(200, 216, 228, 0.4)' }, ticks: { color: '#475569' } },
                    x: { border: { display: false }, grid: { display: false }, ticks: { color: '#475569' } }
                  }
                }}
                data={{
                  labels: salesData.labels,
                  datasets: [{
                    fill: true,
                    data: salesData.values,
                    borderColor: '#2b6777',
                    backgroundColor: (context: any) => {
                      const ctx = context.chart.ctx;
                      const gradient = ctx.createLinearGradient(0, 0, 0, 280);
                      gradient.addColorStop(0, 'rgba(43, 103, 119, 0.2)');
                      gradient.addColorStop(1, 'rgba(43, 103, 119, 0.0)');
                      return gradient;
                    },
                    tension: 0.35,
                    pointRadius: 4,
                    pointHoverRadius: 7,
                    pointBackgroundColor: '#52ab98',
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2,
                    borderWidth: 2.5,
                  }],
                }}
              />
            )}
          </div>
        </div>

        {/* Category Distribution */}
        <div className="bg-white border border-[#c8d8e4]/70 rounded-2xl p-6 flex flex-col relative overflow-hidden shadow-md">
          <h3 className="text-lg font-bold text-[#2b6777] tracking-tight mb-6 z-10 flex items-center gap-2">
            <PieChart className="w-4 h-4 text-[#52ab98]" />
            Category Breakdown
          </h3>
          <div className="h-44 relative flex items-center justify-center z-10">
            {loading || catLabels.length === 0 ? (
              <div className="w-40 h-40 bg-slate-100 rounded-full animate-pulse" />
            ) : (
              <Doughnut
                options={{ ...cleanChartOpts, cutout: '72%' }}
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
          <div className="mt-6 space-y-2 z-10">
            {catLabels.slice(0, 5).map((cat, i) => (
              <div key={cat} className="flex items-center justify-between text-xs bg-slate-50 px-3 py-2 rounded-xl border border-slate-100">
                <div className="flex items-center gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: COLORS[i % COLORS.length] }} />
                  <span className="font-semibold text-slate-700">{cat}</span>
                </div>
                <span className="font-extrabold text-[#2b6777]">{categoryCount[cat]}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stock Levels Bar Chart */}
      <div className="bg-white border border-[#c8d8e4]/70 rounded-2xl p-6 flex flex-col relative overflow-hidden shadow-md">
        <h3 className="text-lg font-bold text-[#2b6777] tracking-tight mb-6 z-10">
          Current Stock Levels vs. Reorder Threshold (Top 10 Products)
        </h3>
        <div className="h-64 relative z-10">
          {loading ? (
            <div className="w-full h-full bg-slate-100 rounded-xl animate-pulse" />
          ) : (
            <Bar
              options={{
                ...cleanChartOpts,
                scales: {
                  y: { beginAtZero: true, border: { display: false }, grid: { color: 'rgba(200, 216, 228, 0.4)' }, ticks: { color: '#475569' } },
                  x: { border: { display: false }, grid: { display: false }, ticks: { color: '#475569' } },
                },
              }}
              data={{
                labels: stockItems.map((p) => p.name.length > 20 ? p.name.slice(0, 18) + '…' : p.name),
                datasets: [
                  {
                    label: 'Current Stock',
                    data: stockItems.map((p) => p.stock),
                    backgroundColor: stockItems.map((p) =>
                      p.status === 'Critical' ? 'rgba(225, 29, 72, 0.85)' :
                      p.status === 'Low Stock' ? 'rgba(217, 119, 6, 0.85)' :
                      'rgba(43, 103, 119, 0.85)'
                    ),
                    borderRadius: 6,
                    borderSkipped: false,
                  },
                ],
              }}
            />
          )}
        </div>
        <div className="flex items-center flex-wrap gap-6 mt-5 text-xs font-semibold text-slate-500 z-10">
          <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-[#2b6777]" /> IN STOCK</div>
          <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> LOW STOCK</div>
          <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> CRITICAL</div>
        </div>
      </div>
    </div>
  );
}
