"use client";
import { useQuery, useMutation } from "@tanstack/react-query";
import { subscriptionsApi } from "@/lib/api";
import { getStoredUser, PLAN_LABELS } from "@/lib/auth";
import { Check, Zap, ArrowRight } from "lucide-react";
import clsx from "clsx";

const PLAN_DETAILS = [
  {
    id: "free",
    name: "Free",
    price: 0,
    features: [
      "1 campanha ativa",
      "Meta Ads",
      "Dashboard básico",
      "Suporte por email",
    ],
    featured: false,
  },
  {
    id: "pro",
    name: "Pro",
    price: 49,
    features: [
      "10 campanhas ativas",
      "Meta Ads + Google Ads",
      "Creative AI (copy + imagens)",
      "Analytics avançados",
      "A/B Testing automático",
      "Suporte prioritário",
    ],
    featured: true,
  },
  {
    id: "growth",
    name: "Growth",
    price: 149,
    features: [
      "Campanhas ilimitadas",
      "Meta + Google + TikTok Ads",
      "Creative AI completo",
      "Analytics em tempo real",
      "Otimização automática de budget",
      "White-label básico",
      "API access",
      "Suporte dedicado",
    ],
    featured: false,
  },
];

export default function BillingPage() {
  const user = getStoredUser();

  const { data: currentSub } = useQuery({
    queryKey: ["current-subscription"],
    queryFn: () => subscriptionsApi.current().then((r) => r.data),
  });

  const { data: paymentsData } = useQuery({
    queryKey: ["payments"],
    queryFn: () => subscriptionsApi.payments().then((r) => r.data),
  });

  const subscribeMutation = useMutation({
    mutationFn: (plan: string) => subscriptionsApi.subscribe(plan),
    onSuccess: (res) => {
      if (res.data.checkout_url) {
        window.location.href = res.data.checkout_url;
      } else {
        window.location.reload();
      }
    },
  });

  const cancelMutation = useMutation({
    mutationFn: () => subscriptionsApi.cancel(),
    onSuccess: () => window.location.reload(),
  });

  const currentPlan = user?.plan || "free";
  const payments = paymentsData || [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Subscrição & Faturação</h1>
        <p className="text-gray-500 text-sm mt-1">Gerencie o seu plano e histórico de pagamentos</p>
      </div>

      {/* Current Plan */}
      <div className="card">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">Plano atual</p>
            <p className="text-xl font-bold text-gray-900 mt-0.5">{PLAN_LABELS[currentPlan]}</p>
            {currentSub && (
              <p className="text-sm text-gray-500 mt-1">
                {currentSub.status === "active" ? "Renovação em" : "Expira em"}{" "}
                {currentSub.current_period_end
                  ? new Date(currentSub.current_period_end).toLocaleDateString("pt-PT")
                  : "—"}
              </p>
            )}
          </div>
          {currentPlan !== "free" && (
            <button
              onClick={() => { if (confirm("Cancelar subscrição?")) cancelMutation.mutate(); }}
              className="text-sm text-red-600 hover:text-red-700 font-medium"
            >
              Cancelar subscrição
            </button>
          )}
        </div>
      </div>

      {/* Plans */}
      <div>
        <h2 className="font-semibold text-gray-900 mb-4">Planos disponíveis</h2>
        <div className="grid md:grid-cols-3 gap-4">
          {PLAN_DETAILS.map((plan) => {
            const isCurrent = currentPlan === plan.id;
            return (
              <div
                key={plan.id}
                className={clsx(
                  "rounded-xl border-2 p-6",
                  plan.featured ? "border-primary-500 bg-primary-50" : "border-gray-200 bg-white",
                  isCurrent && "ring-2 ring-green-500"
                )}
              >
                {plan.featured && (
                  <div className="text-xs font-semibold text-primary-600 bg-primary-100 px-2 py-0.5 rounded-full inline-block mb-3">
                    Mais popular
                  </div>
                )}
                <div className="font-bold text-gray-900 text-lg">{plan.name}</div>
                <div className="flex items-end gap-1 mt-2 mb-4">
                  <span className="text-3xl font-black text-gray-900">€{plan.price}</span>
                  <span className="text-gray-500 text-sm mb-1">/mês</span>
                </div>

                <ul className="space-y-2 mb-6">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-gray-700">
                      <Check size={15} className="text-green-500 flex-shrink-0 mt-0.5" />
                      {f}
                    </li>
                  ))}
                </ul>

                {isCurrent ? (
                  <div className="w-full text-center py-2 rounded-lg bg-green-100 text-green-700 text-sm font-medium">
                    Plano atual
                  </div>
                ) : (
                  <button
                    onClick={() => subscribeMutation.mutate(plan.id)}
                    disabled={subscribeMutation.isPending}
                    className={clsx(
                      "w-full py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors",
                      plan.featured
                        ? "bg-primary-600 hover:bg-primary-700 text-white"
                        : "bg-gray-900 hover:bg-gray-800 text-white"
                    )}
                  >
                    {subscribeMutation.isPending ? "A processar..." : (
                      <>
                        {plan.price === 0 ? "Mudar para Free" : `Subscrever ${plan.name}`}
                        <ArrowRight size={14} />
                      </>
                    )}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* White-Label */}
      <div className="card bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Zap size={16} className="text-amber-600" />
              <h2 className="font-semibold text-gray-900">White-Label para Agências</h2>
            </div>
            <p className="text-sm text-gray-600 max-w-md">
              Ofereça a plataforma com a sua marca. Planos a partir de €299/mês para 10 clientes.
            </p>
          </div>
          <button
            onClick={() => subscribeMutation.mutate("white_label_10")}
            className="btn-primary flex items-center gap-2 whitespace-nowrap"
          >
            Saber Mais <ArrowRight size={14} />
          </button>
        </div>
      </div>

      {/* Payment History */}
      {payments.length > 0 && (
        <div className="card p-0 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Histórico de Pagamentos</h2>
          </div>
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left text-xs font-medium text-gray-500 px-6 py-3">DATA</th>
                <th className="text-left text-xs font-medium text-gray-500 px-4 py-3">DESCRIÇÃO</th>
                <th className="text-right text-xs font-medium text-gray-500 px-4 py-3">VALOR</th>
                <th className="text-left text-xs font-medium text-gray-500 px-4 py-3">ESTADO</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {payments.map((p: Record<string, unknown>) => (
                <tr key={p.id as string}>
                  <td className="px-6 py-3 text-sm text-gray-600">
                    {new Date(p.created_at as string).toLocaleDateString("pt-PT")}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-900">{p.description as string || p.payment_type as string}</td>
                  <td className="px-4 py-3 text-sm text-gray-900 text-right font-medium">
                    €{(p.amount as number).toFixed(2)}
                  </td>
                  <td className="px-4 py-3">
                    <span className={clsx(
                      "badge text-xs",
                      p.status === "succeeded" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                    )}>
                      {p.status === "succeeded" ? "Pago" : "Falhou"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
