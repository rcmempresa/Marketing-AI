"use client";
import { useQuery } from "@tanstack/react-query";
import { campaignsApi, DashboardStats, Campaign } from "@/lib/api";
import { STATUS_LABELS, STATUS_COLORS } from "@/lib/auth";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import { TrendingUp, Megaphone, DollarSign, Target, Zap, ArrowRight } from "lucide-react";
import Link from "next/link";
import clsx from "clsx";

const mockChartData = Array.from({ length: 14 }, (_, i) => {
  const date = new Date();
  date.setDate(date.getDate() - (13 - i));
  return {
    date: date.toLocaleDateString("pt-PT", { day: "2-digit", month: "short" }),
    spend: Math.round(50 + Math.random() * 200),
    revenue: Math.round(150 + Math.random() * 800),
    conversions: Math.round(2 + Math.random() * 30),
  };
});

export default function DashboardPage() {
  const { data: statsData } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: () => campaignsApi.dashboard().then((r) => r.data as DashboardStats),
  });

  const { data: campaignsData } = useQuery({
    queryKey: ["campaigns", { page: 1, page_size: 5 }],
    queryFn: () => campaignsApi.list({ page: 1, page_size: 5 }).then((r) => r.data),
  });

  const stats = statsData || {
    total_campaigns: 0,
    active_campaigns: 0,
    total_spend: 0,
    total_revenue: 0,
    avg_roas: 0,
    total_conversions: 0,
    performance_fee_total: 0,
  };

  const recentCampaigns: Campaign[] = campaignsData?.items || [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Visão geral das suas campanhas (últimos 30 dias)</p>
        </div>
        <Link href="/campaigns/new" className="btn-primary flex items-center gap-2">
          <Zap size={16} />
          Nova Campanha
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Campanhas Ativas"
          value={stats.active_campaigns.toString()}
          sub={`de ${stats.total_campaigns} total`}
          icon={<Megaphone size={20} className="text-primary-600" />}
          color="primary"
        />
        <StatCard
          label="Ad Spend Total"
          value={`€${stats.total_spend.toFixed(2)}`}
          sub="últimos 30 dias"
          icon={<DollarSign size={20} className="text-orange-500" />}
          color="orange"
        />
        <StatCard
          label="Receita Gerada"
          value={`€${stats.total_revenue.toFixed(2)}`}
          sub={`ROAS: ${stats.avg_roas.toFixed(2)}x`}
          icon={<TrendingUp size={20} className="text-green-500" />}
          color="green"
        />
        <StatCard
          label="Conversões"
          value={stats.total_conversions.toString()}
          sub={`Fee: €${stats.performance_fee_total.toFixed(2)}`}
          icon={<Target size={20} className="text-purple-500" />}
          color="purple"
        />
      </div>

      {/* Chart */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-semibold text-gray-900">Performance das Campanhas</h2>
          <div className="flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-primary-500"></span>Ad Spend
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-green-500"></span>Receita
            </span>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={mockChartData}>
            <defs>
              <linearGradient id="colorSpend" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366F1" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10B981" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
            <XAxis dataKey="date" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
            <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
            <Tooltip
              contentStyle={{ borderRadius: "8px", border: "1px solid #E5E7EB", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)" }}
            />
            <Area type="monotone" dataKey="spend" stroke="#6366F1" strokeWidth={2} fill="url(#colorSpend)" name="Ad Spend (€)" />
            <Area type="monotone" dataKey="revenue" stroke="#10B981" strokeWidth={2} fill="url(#colorRevenue)" name="Receita (€)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Recent Campaigns */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-900">Campanhas Recentes</h2>
          <Link href="/campaigns" className="text-primary-600 text-sm font-medium flex items-center gap-1 hover:underline">
            Ver todas <ArrowRight size={14} />
          </Link>
        </div>

        {recentCampaigns.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="space-y-3">
            {recentCampaigns.map((campaign) => (
              <Link
                key={campaign.id}
                href={`/campaigns/${campaign.id}`}
                className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-primary-50 flex items-center justify-center text-sm">
                    {campaign.platform === "meta" ? "📘" : campaign.platform === "google" ? "🔍" : "🎵"}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{campaign.name}</p>
                    <p className="text-xs text-gray-400">{campaign.platform} · €{campaign.daily_budget}/dia</p>
                  </div>
                </div>
                <span className={clsx("badge", STATUS_COLORS[campaign.status])}>
                  {STATUS_LABELS[campaign.status]}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({
  label, value, sub, icon, color,
}: {
  label: string; value: string; sub: string; icon: React.ReactNode; color: string;
}) {
  const bgColors: Record<string, string> = {
    primary: "bg-primary-50",
    orange: "bg-orange-50",
    green: "bg-green-50",
    purple: "bg-purple-50",
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm text-gray-500">{label}</p>
        <div className={clsx("w-8 h-8 rounded-lg flex items-center justify-center", bgColors[color])}>
          {icon}
        </div>
      </div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-xs text-gray-400 mt-1">{sub}</p>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="text-center py-12">
      <div className="w-16 h-16 bg-primary-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
        <Megaphone size={32} className="text-primary-400" />
      </div>
      <h3 className="font-semibold text-gray-900 mb-2">Sem campanhas ainda</h3>
      <p className="text-sm text-gray-500 mb-4">
        Crie a sua primeira campanha com IA em menos de 2 minutos.
      </p>
      <Link href="/campaigns/new" className="btn-primary inline-flex items-center gap-2">
        <Zap size={16} />
        Criar Primeira Campanha
      </Link>
    </div>
  );
}
