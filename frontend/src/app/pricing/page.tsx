import Link from "next/link";
import { Check } from "lucide-react";

const plans = [
  {
    name: "Free",
    price: "0€",
    period: "/mês",
    description: "Para começar e testar a plataforma",
    features: [
      "1 campanha ativa",
      "Meta Ads básico",
      "Dashboard analytics",
      "Suporte por email",
    ],
    cta: "Começar Grátis",
    href: "/auth/register",
    featured: false,
    color: "gray",
  },
  {
    name: "Pro",
    price: "49€",
    period: "/mês",
    description: "Para PMEs a crescer",
    features: [
      "10 campanhas ativas",
      "Meta Ads + Google Ads",
      "Creative AI (copy + imagens)",
      "Analytics avançados",
      "A/B Testing automático",
      "Suporte prioritário",
      "2% performance fee",
    ],
    cta: "Começar Pro",
    href: "/auth/register?plan=pro",
    featured: true,
    color: "primary",
  },
  {
    name: "Growth",
    price: "149€",
    period: "/mês",
    description: "Para escalar sem limites",
    features: [
      "Campanhas ilimitadas",
      "Meta + Google + TikTok Ads",
      "Creative AI full (vídeo incluído)",
      "Analytics em tempo real",
      "Otimização automática de budget",
      "White-label básico",
      "API access",
      "Suporte dedicado",
      "2% performance fee",
    ],
    cta: "Escalar Agora",
    href: "/auth/register?plan=growth",
    featured: false,
    color: "purple",
  },
];

const agencyPlans = [
  {
    name: "White-Label 10",
    price: "299€",
    clients: "10 clientes",
    features: [
      "Até 10 clientes",
      "Branding personalizado",
      "Dashboard white-label",
      "Todas as features Growth",
      "Account manager dedicado",
    ],
  },
  {
    name: "White-Label 25",
    price: "499€",
    clients: "25 clientes",
    features: [
      "Até 25 clientes",
      "Branding completo",
      "API completa",
      "Todas as features Growth",
      "SLA 99.9%",
      "Account manager dedicado",
    ],
  },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Nav */}
      <nav className="bg-white border-b border-gray-100 px-8 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">AI</span>
            </div>
            <span className="font-bold text-gray-900">Marketing AI</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/auth/login" className="text-gray-600 hover:text-gray-900 text-sm">Entrar</Link>
            <Link href="/auth/register" className="btn-primary py-2 text-sm">Começar Grátis</Link>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-8 py-20">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-black text-gray-900 mb-4">
            Preços simples e transparentes
          </h1>
          <p className="text-xl text-gray-500 max-w-xl mx-auto">
            Comece grátis. Escale quando precisar. Sem surpresas na fatura.
          </p>
        </div>

        {/* Main plans */}
        <div className="grid md:grid-cols-3 gap-6 mb-20">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-2xl p-8 ${
                plan.featured
                  ? "bg-primary-600 text-white shadow-2xl scale-105 ring-4 ring-primary-200"
                  : "bg-white border border-gray-200"
              }`}
            >
              <div className={`text-sm font-semibold mb-1 ${plan.featured ? "text-primary-200" : "text-primary-600"}`}>
                {plan.name}
              </div>
              <div className="flex items-end gap-1 mb-1">
                <span className={`text-5xl font-black ${plan.featured ? "text-white" : "text-gray-900"}`}>
                  {plan.price}
                </span>
                <span className={`text-sm mb-2 ${plan.featured ? "text-primary-200" : "text-gray-500"}`}>
                  {plan.period}
                </span>
              </div>
              <p className={`text-sm mb-6 ${plan.featured ? "text-primary-100" : "text-gray-500"}`}>
                {plan.description}
              </p>

              <ul className="space-y-3 mb-8">
                {plan.features.map((f) => (
                  <li key={f} className={`flex items-start gap-2.5 text-sm ${plan.featured ? "text-primary-50" : "text-gray-700"}`}>
                    <Check size={16} className={`flex-shrink-0 mt-0.5 ${plan.featured ? "text-green-300" : "text-green-500"}`} />
                    {f}
                  </li>
                ))}
              </ul>

              <Link
                href={plan.href}
                className={`block w-full text-center py-3 rounded-xl font-semibold transition-colors ${
                  plan.featured
                    ? "bg-white text-primary-600 hover:bg-primary-50"
                    : "bg-primary-600 text-white hover:bg-primary-700"
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>

        {/* Agency plans */}
        <div className="text-center mb-10">
          <h2 className="text-2xl font-bold text-gray-900">Para Agências</h2>
          <p className="text-gray-500 mt-2">Ofereça a plataforma com a sua marca</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto mb-16">
          {agencyPlans.map((plan) => (
            <div key={plan.name} className="bg-white border-2 border-amber-200 rounded-2xl p-6">
              <div className="text-sm font-semibold text-amber-600 mb-1">{plan.name}</div>
              <div className="text-3xl font-black text-gray-900 mb-1">
                {plan.price}<span className="text-lg font-normal text-gray-500">/mês</span>
              </div>
              <div className="text-sm text-gray-500 mb-4">{plan.clients}</div>
              <ul className="space-y-2 mb-6">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-gray-700">
                    <Check size={14} className="text-green-500 flex-shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link href="/auth/register" className="block w-full text-center py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-semibold transition-colors text-sm">
                Começar Agência
              </Link>
            </div>
          ))}
        </div>

        {/* FAQ */}
        <div className="max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">Perguntas Frequentes</h2>
          <div className="space-y-4">
            {faqs.map((faq) => (
              <div key={faq.q} className="bg-white rounded-xl p-5 border border-gray-100">
                <h3 className="font-semibold text-gray-900 mb-2">{faq.q}</h3>
                <p className="text-sm text-gray-600">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const faqs = [
  {
    q: "O que é a taxa de performance?",
    a: "Nos planos Pro e Growth, cobramos 2% do total de Ad Spend gerido pela plataforma. Se gastar €1.000 em Meta Ads num mês, cobramos €20 extra.",
  },
  {
    q: "Posso mudar de plano a qualquer momento?",
    a: "Sim. Pode fazer upgrade ou downgrade a qualquer momento. As alterações são aplicadas imediatamente.",
  },
  {
    q: "Funciona sem as minhas chaves API das plataformas?",
    a: "No modo demo/desenvolvimento, sim — usamos mocks. Para campanhas reais, precisa das suas credenciais de Meta Ads, Google Ads etc.",
  },
  {
    q: "O que inclui o White-Label?",
    a: "Logo, cores e domínio personalizado. Os seus clientes acedem à plataforma com a sua marca, sem referência ao Marketing AI.",
  },
];
