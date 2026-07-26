import { motion } from 'framer-motion';
import { Cpu, Activity, ShieldCheck, Database, Zap } from 'lucide-react';

export default function AICoreVisualizer() {
  return (
    <div className="w-full bg-[#111827]/90 border border-slate-800 rounded-2xl p-6 shadow-md backdrop-blur-xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800/80 pb-4 mb-5 gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
              AI Demand Engine
            </h4>
            <p className="text-xs text-slate-400 font-medium">
              Real-time predictive ML pipeline & automated reordering
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-lg text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Model Active • 99.8% Reliability
          </span>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#162032]/70 p-4 rounded-xl border border-slate-800/80">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400 mb-2">
            <span className="flex items-center gap-1.5 text-slate-300">
              <Zap className="w-3.5 h-3.5 text-indigo-400" /> Inference Latency
            </span>
            <span className="text-emerald-400 font-bold">12.4 ms</span>
          </div>
          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400"
              initial={{ width: '0%' }}
              animate={{ width: '92%' }}
              transition={{ duration: 1, ease: 'easeOut' }}
            />
          </div>
        </div>

        <div className="bg-[#162032]/70 p-4 rounded-xl border border-slate-800/80">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400 mb-2">
            <span className="flex items-center gap-1.5 text-slate-300">
              <Database className="w-3.5 h-3.5 text-blue-400" /> Throughput
            </span>
            <span className="text-indigo-400 font-bold">4.8k ops/sec</span>
          </div>
          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-blue-500 to-indigo-500"
              initial={{ width: '0%' }}
              animate={{ width: '88%' }}
              transition={{ duration: 1, ease: 'easeOut', delay: 0.1 }}
            />
          </div>
        </div>

        <div className="bg-[#162032]/70 p-4 rounded-xl border border-slate-800/80">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400 mb-2">
            <span className="flex items-center gap-1.5 text-slate-300">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Stockout Risk Index
            </span>
            <span className="text-emerald-400 font-bold">Low Risk</span>
          </div>
          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-emerald-500"
              initial={{ width: '0%' }}
              animate={{ width: '95%' }}
              transition={{ duration: 1, ease: 'easeOut', delay: 0.2 }}
            />
          </div>
        </div>

        <div className="bg-[#162032]/70 p-4 rounded-xl border border-slate-800/80">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400 mb-2">
            <span className="flex items-center gap-1.5 text-slate-300">
              <Activity className="w-3.5 h-3.5 text-purple-400" /> Auto-Order Status
            </span>
            <span className="text-indigo-400 font-bold">Enabled</span>
          </div>
          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-indigo-500"
              initial={{ width: '0%' }}
              animate={{ width: '100%' }}
              transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
