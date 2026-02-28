"use client";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { campaignsApi, Campaign } from "@/lib/api";
import { STATUS_LABELS, STATUS_COLORS } from "@/lib/auth";
import Link from "next/link";
import { Zap, MoreVertical, Pause, Trash2, RefreshCw, Eye } from "lucide-react";
import clsx from "clsx";

export default function CampaignsPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [filterStatus, setFilterStatus] = useState<string>("");

  const { data, isLoading } = useQuery({
    queryKey: ["campaigns", { page, status: filterStatus }],
    queryFn: () =>
      campaignsApi.list({ page, page_size: 20, status: filterStatus || undefined }).then((r) => r.data),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => campaignsApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["campaigns"] }),
  });

  const campaigns: Campaign[] = data?.items || [];
  const total: number = data?.total || 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Campanhas</h1>
          <p className="text-gray-500 text-sm mt-1">{total} campanha{total !== 1 ? "s" : ""} no total</p>
        </div>
        <Link href="/campaigns/new" className="btn-primary flex items-center gap-2">
          <Zap size={16} />
          Nova Campanha
        </Link>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2">
        {["", "active", "paused", "generating", "draft", "completed", "failed"].map((s) => (
          <button
            key={s}
            onClick={() => { setFilterStatus(s); setPage(1); }}
            className={clsx(
              "px-3 py-1.5 rounded-lg text-sm font-medium transition-colors",
              filterStatus === s
                ? "bg-primary-600 text-white"
                : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
            )}
          >
            {s === "" ? "Todas" : STATUS_LABELS[s] || s}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : campaigns.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-400 mb-4">Nenhuma campanha encontrada</p>
            <Link href="/campaigns/new" className="btn-primary inline-flex items-center gap-2">
              <Zap size={16} />
              Criar Campanha
            </Link>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="text-left text-xs font-medium text-gray-500 px-6 py-3">CAMPANHA</th>
                <th className="text-left text-xs font-medium text-gray-500 px-4 py-3">PLATAFORMA</th>
                <th className="text-left text-xs font-medium text-gray-500 px-4 py-3">ESTADO</th>
                <th className="text-left text-xs font-medium text-gray-500 px-4 py-3">BUDGET/DIA</th>
                <th className="text-left text-xs font-medium text-gray-500 px-4 py-3">CRIADO</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {campaigns.map((campaign) => (
                <tr key={campaign.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-primary-50 rounded-lg flex items-center justify-center text-sm flex-shrink-0">
                        {campaign.platform === "meta" ? "📘" : campaign.platform === "google" ? "🔍" : "🎵"}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900 line-clamp-1">{campaign.name}</p>
                        <p className="text-xs text-gray-400 line-clamp-1">{campaign.product_url}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <span className="text-sm text-gray-600 capitalize">{campaign.platform}</span>
                  </td>
                  <td className="px-4 py-4">
                    <span className={clsx("badge", STATUS_COLORS[campaign.status])}>
                      {STATUS_LABELS[campaign.status]}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <span className="text-sm text-gray-900">
                      €{campaign.daily_budget?.toFixed(2) || "—"}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <span className="text-sm text-gray-500">
                      {new Date(campaign.created_at).toLocaleDateString("pt-PT")}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-1">
                      <Link
                        href={`/campaigns/${campaign.id}`}
                        className="p-1.5 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors"
                      >
                        <Eye size={16} />
                      </Link>
                      <button
                        onClick={() => {
                          if (confirm("Eliminar esta campanha?")) {
                            deleteMutation.mutate(campaign.id);
                          }
                        }}
                        className="p-1.5 rounded hover:bg-red-50 text-gray-400 hover:text-red-600 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {total > 20 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500">
            Página {page} de {Math.ceil(total / 20)}
          </p>
          <div className="flex gap-2">
            <button
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
              className="btn-secondary py-1.5 px-3 text-sm disabled:opacity-40"
            >
              Anterior
            </button>
            <button
              disabled={page >= Math.ceil(total / 20)}
              onClick={() => setPage(page + 1)}
              className="btn-secondary py-1.5 px-3 text-sm disabled:opacity-40"
            >
              Próxima
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
