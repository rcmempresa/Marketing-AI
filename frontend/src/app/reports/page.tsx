"use client";
import { useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Legend,
} from "recharts";
import { Download } from "lucide-react";

// Mock data for reports
const monthlyData = [
  { month: "Set", spend: 1200, revenue: 3800, conversions: 45, roas: 3.2 },
  { month: "Out", spend: 1800, revenue: 6200, conversions: 72, roas: 3.4 },
  { month: "Nov", spend: 3200, revenue: 12400, conversions: 145, roas: 3.9 },
  { month: "Dez", spend: 4100, revenue: 18200, conversions: 198, roas: 4.4 },
  { month: "Jan", spend: 2800, revenue: 9400, conversions: 112, roas: 3.4 },
  { month: "Fev", spend: 3100, revenue: 11200, conversions: 138, roas: 3.6 },
];

const platformData = [
  { name: "Meta Ads", value: 65, color: "#4F46E5" },
  { name: "Google Ads", value: 25, color: "#0EA5E9" },
  { name: "TikTok Ads", value: 10, color: "#10B981" },
];

const topCampaigns = [
  { name: "Black Friday - Moda", spend: 850, revenue: 4200, roas: 4.9, conversions: 58 },
  { name: "Verão - Beleza", spend: 620, revenue: 2480, roas: 4.0, conversions: 34 },
  { name: "Promo Natal", spend: 940, revenue: 3290, roas: 3.5, conversions: 42 },
  { name: "Lançamento Produto X", spend: 480, revenue: 1440, roas: 3.0, conversions: 19 },
  { name: "Retargeting Cart", spend: 320, revenue: 1280, roas: 4.0, conversions: 28 },
];

export default function ReportsPage() {
  const [period, setPeriod] = useState("6m");

  const totals = monthlyData.reduce(
    (acc, m) => ({
      spend: acc.spend + m.spend,
      revenue: acc.revenue + m.revenue,
      conversions: acc.conversions + m.conversions,
    }),
    { spend: 0, revenue: 0, conversions: 0 }
  );
  const avgRoas = totals.revenue / totals.spend;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Relatórios</h1>
          <p className="text-gray-500 text-sm mt-1">Análise completa de performance</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-white border border-gray-200 rounded-lg p-1">
            {["7d", "30d", "3m", "6m", "1a"].map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                  period === p ? "bg-primary-600 text-white" : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
          <button className="btn-secondary flex items-center gap-2 py-2">
            <Download size={15} />
            Exportar PDF
          </button>
        </div>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Ad Spend Total", value: `€${totals.spend.toLocaleString("pt-PT")}`, change: "+23%" },
          { label: "Receita Total", value: `€${totals.revenue.toLocaleString("pt-PT")}`, change: "+31%" },
          { label: "ROAS Médio", value: `${avgRoas.toFixed(2)}x`, change: "+0.4x" },
          { label: "Conversões", value: totals.conversions.toString(), change: "+18%" },
        ].map((kpi) => (
          <div key={kpi.label} className="card">
            <p className="text-sm text-gray-500">{kpi.label}</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{kpi.value}</p>
            <p className="text-sm text-green-600 font-medium mt-1">↑ {kpi.change} vs período anterior</p>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Revenue vs Spend */}
        <div className="lg:col-span-2 card">
          <h2 className="font-semibold text-gray-900 mb-6">Ad Spend vs Receita</h2>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={monthlyData} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip
                formatter={(value) => [`€${value}`, ""]}
                contentStyle={{ borderRadius: "8px", border: "1px solid #E5E7EB" }}
              />
              <Bar dataKey="spend" name="Ad Spend" fill="#6366F1" radius={[4, 4, 0, 0]} />
              <Bar dataKey="revenue" name="Receita" fill="#10B981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Platform Distribution */}
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-6">Distribuição por Plataforma</h2>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={platformData}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={80}
                dataKey="value"
              >
                {platformData.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
              <Legend
                formatter={(value) => <span className="text-sm text-gray-600">{value}</span>}
              />
              <Tooltip formatter={(value) => [`${value}%`, ""]} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ROAS Trend */}
      <div className="card">
        <h2 className="font-semibold text-gray-900 mb-6">Evolução do ROAS</h2>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={monthlyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
            <XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} domain={[0, 6]} />
            <Tooltip formatter={(value) => [`${value}x`, "ROAS"]} />
            <Line
              type="monotone"
              dataKey="roas"
              stroke="#8B5CF6"
              strokeWidth={3}
              dot={{ fill: "#8B5CF6", r: 5 }}
              name="ROAS"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Top Campaigns Table */}
      <div className="card p-0 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Top Campanhas por ROAS</h2>
        </div>
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              <th className="text-left text-xs font-medium text-gray-500 px-6 py-3">CAMPANHA</th>
              <th className="text-right text-xs font-medium text-gray-500 px-4 py-3">AD SPEND</th>
              <th className="text-right text-xs font-medium text-gray-500 px-4 py-3">RECEITA</th>
              <th className="text-right text-xs font-medium text-gray-500 px-4 py-3">ROAS</th>
              <th className="text-right text-xs font-medium text-gray-500 px-4 py-3">CONVERSÕES</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {topCampaigns.map((c, i) => (
              <tr key={i} className="hover:bg-gray-50">
                <td className="px-6 py-3 text-sm font-medium text-gray-900">{c.name}</td>
                <td className="px-4 py-3 text-sm text-gray-600 text-right">€{c.spend}</td>
                <td className="px-4 py-3 text-sm text-gray-600 text-right">€{c.revenue}</td>
                <td className="px-4 py-3 text-right">
                  <span className={`text-sm font-bold ${c.roas >= 4 ? "text-green-600" : c.roas >= 3 ? "text-primary-600" : "text-amber-600"}`}>
                    {c.roas.toFixed(1)}x
                  </span>
                </td>
                <td className="px-4 py-3 text-sm text-gray-600 text-right">{c.conversions}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
