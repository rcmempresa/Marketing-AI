"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { campaignsApi, Campaign } from "@/lib/api";
import { STATUS_LABELS, STATUS_COLORS } from "@/lib/auth";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { RefreshCw, Pause, Play, Trash2, ExternalLink } from "lucide-react";
import clsx from "clsx";
import Image from "next/image";

export default function CampaignDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const qc = useQueryClient();
  const campaignId = parseInt(id);

  const { data: campaign, isLoading } = useQuery({
    queryKey: ["campaign", campaignId],
    queryFn: () => campaignsApi.get(campaignId).then((r) => r.data as Campaign),
    refetchInterval: (data) =>
      data?.state?.data?.status === "generating" ? 5000 : false,
  });

  const { data: analytics } = useQuery({
    queryKey: ["campaign-analytics", campaignId],
    queryFn: () => campaignsApi.analytics(campaignId, 30).then((r) => r.data),
    enabled: !!campaign && campaign.status !== "draft" && campaign.status !== "generating",
  });

  const deleteMutation = useMutation({
    mutationFn: () => campaignsApi.delete(campaignId),
    onSuccess: () => router.push("/campaigns"),
  });

  const updateMutation = useMutation({
    mutationFn: (data: { status: string }) => campaignsApi.update(campaignId, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["campaign", campaignId] }),
  });

  const regenerateMutation = useMutation({
    mutationFn: () => campaignsApi.regenerate(campaignId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["campaign", campaignId] }),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="text-center py-32">
        <p className="text-gray-500">Campanha não encontrada</p>
        <Link href="/campaigns" className="text-primary-600 hover:underline mt-2 block">Voltar</Link>
      </div>
    );
  }

  const copy = campaign.generated_copy as Record<string, unknown> | undefined;
  const images = campaign.generated_images || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <Link href="/campaigns" className="text-sm text-gray-500 hover:text-gray-700 block mb-2">
            ← Campanhas
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">{campaign.name}</h1>
          <div className="flex items-center gap-3 mt-2">
            <span className={clsx("badge", STATUS_COLORS[campaign.status])}>
              {STATUS_LABELS[campaign.status]}
            </span>
            <span className="text-sm text-gray-500 capitalize">{campaign.platform}</span>
            <span className="text-sm text-gray-500 capitalize">{campaign.objective}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => regenerateMutation.mutate()}
            disabled={regenerateMutation.isPending}
            className="btn-secondary flex items-center gap-2 py-2"
          >
            <RefreshCw size={15} className={regenerateMutation.isPending ? "animate-spin" : ""} />
            Regenerar IA
          </button>

          {campaign.status === "active" ? (
            <button
              onClick={() => updateMutation.mutate({ status: "paused" })}
              className="btn-secondary flex items-center gap-2 py-2"
            >
              <Pause size={15} />
              Pausar
            </button>
          ) : campaign.status === "paused" ? (
            <button
              onClick={() => updateMutation.mutate({ status: "active" })}
              className="btn-primary flex items-center gap-2 py-2"
            >
              <Play size={15} />
              Ativar
            </button>
          ) : null}

          <button
            onClick={() => { if (confirm("Eliminar campanha?")) deleteMutation.mutate(); }}
            className="btn-danger flex items-center gap-2 py-2"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      {/* Generating state */}
      {campaign.status === "generating" && (
        <div className="card bg-gradient-to-r from-primary-50 to-purple-50 border-primary-100">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full animate-spin flex-shrink-0"></div>
            <div>
              <h3 className="font-semibold text-gray-900">A IA está a trabalhar...</h3>
              <p className="text-sm text-gray-600">
                Analisando produto, gerando copy, imagens e audiências. Isto demora 1-2 minutos.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Analytics */}
          {analytics && (
            <div className="card">
              <h2 className="font-semibold text-gray-900 mb-4">Performance (30 dias)</h2>
              <div className="grid grid-cols-3 gap-4 mb-4">
                {[
                  { label: "Ad Spend", value: `€${analytics.stats.total_spend.toFixed(2)}` },
                  { label: "Receita", value: `€${analytics.stats.total_revenue.toFixed(2)}` },
                  { label: "ROAS", value: `${analytics.stats.avg_roas.toFixed(2)}x` },
                  { label: "Impressões", value: analytics.stats.total_impressions.toLocaleString("pt-PT") },
                  { label: "Cliques", value: analytics.stats.total_clicks.toLocaleString("pt-PT") },
                  { label: "Conversões", value: analytics.stats.total_conversions.toString() },
                ].map((s) => (
                  <div key={s.label} className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500">{s.label}</p>
                    <p className="text-lg font-bold text-gray-900">{s.value}</p>
                  </div>
                ))}
              </div>

              {/* Recommendations */}
              {analytics.recommendations?.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-sm font-medium text-gray-700">Recomendações da IA</h3>
                  {analytics.recommendations.map((rec: Record<string, string>, i: number) => (
                    <div
                      key={i}
                      className={clsx(
                        "p-3 rounded-lg text-sm",
                        rec.type === "warning" ? "bg-amber-50 border border-amber-200" :
                        rec.type === "success" ? "bg-green-50 border border-green-200" :
                        "bg-blue-50 border border-blue-200"
                      )}
                    >
                      <p className="font-medium text-gray-900">{rec.title}</p>
                      <p className="text-gray-600 text-xs mt-0.5">{rec.action}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Generated Copy */}
          {copy && (
            <div className="card">
              <h2 className="font-semibold text-gray-900 mb-4">Copy Gerado pela IA</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Headlines</h3>
                  <div className="space-y-1">
                    {(copy.headlines as string[] | undefined)?.map((h: string, i: number) => (
                      <div key={i} className="bg-gray-50 rounded-lg px-3 py-2 text-sm font-medium text-gray-800">
                        {h}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Texto Principal</h3>
                  <div className="bg-gray-50 rounded-lg px-3 py-2 text-sm text-gray-700">
                    {copy.primary_text as string}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">CTAs</h3>
                  <div className="flex flex-wrap gap-2">
                    {(copy.ctas as string[] | undefined)?.map((cta: string, i: number) => (
                      <span key={i} className="bg-primary-100 text-primary-700 text-sm px-3 py-1 rounded-full font-medium">
                        {cta}
                      </span>
                    ))}
                  </div>
                </div>

                {copy.hooks && (
                  <div>
                    <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Hooks</h3>
                    <div className="space-y-1">
                      {(copy.hooks as string[]).map((hook: string, i: number) => (
                        <div key={i} className="text-sm text-gray-600 flex items-start gap-2">
                          <span className="text-primary-500 mt-0.5">→</span>
                          {hook}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Campaign Info */}
          <div className="card">
            <h2 className="font-semibold text-gray-900 mb-4">Detalhes</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Plataforma</span>
                <span className="font-medium capitalize">{campaign.platform}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Objetivo</span>
                <span className="font-medium capitalize">{campaign.objective}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Budget/dia</span>
                <span className="font-medium">€{campaign.daily_budget?.toFixed(2)}</span>
              </div>
              {campaign.niche && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Nicho</span>
                  <span className="font-medium">{campaign.niche}</span>
                </div>
              )}
              {campaign.platform_campaign_id && (
                <div className="flex justify-between">
                  <span className="text-gray-500">ID Plataforma</span>
                  <span className="font-mono text-xs text-gray-700 truncate max-w-[120px]">
                    {campaign.platform_campaign_id}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-500">Criado</span>
                <span className="font-medium">
                  {new Date(campaign.created_at).toLocaleDateString("pt-PT")}
                </span>
              </div>
            </div>

            <a
              href={campaign.product_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-primary-600 text-sm mt-4 hover:underline"
            >
              <ExternalLink size={14} />
              Ver produto
            </a>
          </div>

          {/* Generated Images */}
          {images.length > 0 && (
            <div className="card">
              <h2 className="font-semibold text-gray-900 mb-3">Imagens Geradas</h2>
              <div className="space-y-2">
                {images.map((url, i) => (
                  <div key={i} className="relative aspect-square rounded-lg overflow-hidden bg-gray-100">
                    <Image
                      src={url}
                      alt={`Creative ${i + 1}`}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
