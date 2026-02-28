"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { campaignsApi } from "@/lib/api";
import { Zap, Globe, Target, DollarSign, ChevronRight } from "lucide-react";
import Link from "next/link";

const schema = z.object({
  product_url: z.string().url("URL inválido — inclua https://"),
  name: z.string().optional(),
  platform: z.enum(["meta", "google", "tiktok"]),
  objective: z.enum(["conversions", "traffic", "awareness", "leads", "sales"]),
  niche: z.string().optional(),
  daily_budget: z.coerce.number().min(1, "Budget mínimo: €1"),
  target_location: z.string().default("Portugal"),
  target_age_min: z.coerce.number().min(13).max(65).default(18),
  target_age_max: z.coerce.number().min(13).max(65).default(65),
});

type FormData = z.infer<typeof schema>;

const platforms = [
  { value: "meta", label: "Meta Ads", emoji: "📘", description: "Facebook & Instagram" },
  { value: "google", label: "Google Ads", emoji: "🔍", description: "Search & Display" },
  { value: "tiktok", label: "TikTok Ads", emoji: "🎵", description: "Vídeo curto", disabled: false },
];

const objectives = [
  { value: "conversions", label: "Conversões", description: "Maximizar vendas" },
  { value: "traffic", label: "Tráfego", description: "Visitas ao site" },
  { value: "awareness", label: "Alcance", description: "Aumentar notoriedade" },
  { value: "leads", label: "Leads", description: "Capturar contactos" },
];

const niches = [
  "Moda & Vestuário", "Beleza & Cosméticos", "Saúde & Bem-estar",
  "Tecnologia", "Casa & Jardim", "Desporto & Fitness",
  "Alimentação & Bebidas", "Viagens", "Pets", "Educação",
];

export default function NewCampaignPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [step, setStep] = useState(1);

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      platform: "meta",
      objective: "conversions",
      target_location: "Portugal",
      target_age_min: 18,
      target_age_max: 65,
    },
  });

  const selectedPlatform = watch("platform");
  const selectedObjective = watch("objective");

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    setError("");
    try {
      const res = await campaignsApi.create(data);
      router.push(`/campaigns/${res.data.id}`);
    } catch (err: unknown) {
      const axiosError = err as { response?: { data?: { detail?: string } } };
      setError(axiosError.response?.data?.detail || "Erro ao criar campanha");
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <Link href="/campaigns" className="text-sm text-gray-500 hover:text-gray-700 mb-4 inline-block">
          ← Campanhas
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Nova Campanha com IA</h1>
        <p className="text-gray-500 text-sm mt-1">
          Insira o URL do seu produto e a IA trata do resto — copy, imagens e audiências.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4 text-sm">
            {error}
          </div>
        )}

        {/* Step 1: Product URL */}
        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center text-primary-700 font-bold text-sm">1</div>
            <div>
              <h2 className="font-semibold text-gray-900">URL do Produto</h2>
              <p className="text-xs text-gray-500">A IA vai analisar o produto automaticamente</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="label">URL do Produto *</label>
              <div className="relative">
                <Globe size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  {...register("product_url")}
                  className="input pl-9"
                  placeholder="https://minhaloja.com/produto/nome-do-produto"
                />
              </div>
              {errors.product_url && <p className="text-red-500 text-xs mt-1">{errors.product_url.message}</p>}
            </div>

            <div>
              <label className="label">Nome da Campanha (opcional)</label>
              <input {...register("name")} className="input" placeholder="Ex: Black Friday - Produto X" />
            </div>

            <div>
              <label className="label">Nicho</label>
              <select {...register("niche")} className="input">
                <option value="">Selecionar nicho (opcional)</option>
                {niches.map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Step 2: Platform */}
        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center text-primary-700 font-bold text-sm">2</div>
            <div>
              <h2 className="font-semibold text-gray-900">Plataforma</h2>
              <p className="text-xs text-gray-500">Onde quer publicar os anúncios</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {platforms.map((p) => (
              <button
                key={p.value}
                type="button"
                onClick={() => setValue("platform", p.value as "meta" | "google" | "tiktok")}
                className={`p-4 rounded-xl border-2 text-left transition-all ${
                  selectedPlatform === p.value
                    ? "border-primary-500 bg-primary-50"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <div className="text-2xl mb-2">{p.emoji}</div>
                <div className="font-medium text-sm text-gray-900">{p.label}</div>
                <div className="text-xs text-gray-500">{p.description}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Step 3: Objective */}
        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center text-primary-700 font-bold text-sm">3</div>
            <div>
              <h2 className="font-semibold text-gray-900">Objetivo</h2>
              <p className="text-xs text-gray-500">O que pretende alcançar com esta campanha</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {objectives.map((o) => (
              <button
                key={o.value}
                type="button"
                onClick={() => setValue("objective", o.value as FormData["objective"])}
                className={`p-3 rounded-xl border-2 text-left transition-all ${
                  selectedObjective === o.value
                    ? "border-primary-500 bg-primary-50"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <div className="font-medium text-sm text-gray-900">{o.label}</div>
                <div className="text-xs text-gray-500">{o.description}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Step 4: Budget */}
        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center text-primary-700 font-bold text-sm">4</div>
            <div>
              <h2 className="font-semibold text-gray-900">Budget & Audiência</h2>
              <p className="text-xs text-gray-500">Defina o investimento diário</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Budget Diário (€) *</label>
              <div className="relative">
                <DollarSign size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  {...register("daily_budget")}
                  type="number"
                  step="0.01"
                  className="input pl-9"
                  placeholder="20.00"
                />
              </div>
              {errors.daily_budget && <p className="text-red-500 text-xs mt-1">{errors.daily_budget.message}</p>}
            </div>
            <div>
              <label className="label">Localização</label>
              <input {...register("target_location")} className="input" placeholder="Portugal" />
            </div>
            <div>
              <label className="label">Idade Mínima</label>
              <input {...register("target_age_min")} type="number" className="input" />
            </div>
            <div>
              <label className="label">Idade Máxima</label>
              <input {...register("target_age_max")} type="number" className="input" />
            </div>
          </div>
        </div>

        {/* AI Notice */}
        <div className="bg-gradient-to-r from-primary-50 to-purple-50 border border-primary-100 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm">
              <Zap size={16} className="text-primary-600" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900">A IA vai fazer por si:</p>
              <ul className="text-xs text-gray-600 mt-1 space-y-1">
                <li>✅ Analisar o produto e extrair informação chave</li>
                <li>✅ Gerar 5 headlines, 3 descrições e CTAs otimizados</li>
                <li>✅ Criar 3 imagens criativas com DALL-E</li>
                <li>✅ Sugerir audiências e interesses relevantes</li>
                <li>✅ Publicar a campanha na plataforma selecionada</li>
              </ul>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full py-4 text-base flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              A criar campanha com IA...
            </>
          ) : (
            <>
              <Zap size={18} />
              Criar Campanha com IA
            </>
          )}
        </button>
      </form>
    </div>
  );
}
