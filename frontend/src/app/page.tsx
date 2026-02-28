import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-800 to-secondary-600">
      {/* Nav */}
      <nav className="flex items-center justify-between px-8 py-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
            <span className="text-primary-600 font-bold text-sm">AI</span>
          </div>
          <span className="text-white font-bold text-xl">Marketing AI</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/pricing" className="text-primary-200 hover:text-white transition-colors">
            Preços
          </Link>
          <Link href="/auth/login" className="text-white hover:text-primary-200 transition-colors">
            Entrar
          </Link>
          <Link
            href="/auth/register"
            className="bg-white text-primary-600 font-semibold px-5 py-2 rounded-lg hover:bg-primary-50 transition-colors"
          >
            Começar Grátis
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <div className="max-w-7xl mx-auto px-8 py-24 text-center">
        <div className="inline-flex items-center gap-2 bg-white/10 text-white/90 text-sm px-4 py-2 rounded-full mb-8">
          <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
          MVP v1.0 — Agora em early access
        </div>

        <h1 className="text-5xl md:text-7xl font-black text-white mb-6 leading-tight">
          Marketing com IA.
          <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-orange-400">
            Em minutos.
          </span>
        </h1>

        <p className="text-xl text-primary-200 max-w-2xl mx-auto mb-12">
          Insira o URL do seu produto e a nossa IA cria campanhas Meta Ads, Google Ads e TikTok Ads
          completas — com copy, imagens e audiências otimizadas automaticamente.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-20">
          <Link
            href="/auth/register"
            className="bg-white text-primary-700 font-bold px-8 py-4 rounded-xl text-lg hover:bg-primary-50 transition-colors shadow-xl"
          >
            Criar Campanha Grátis
          </Link>
          <Link
            href="/pricing"
            className="border-2 border-white/30 text-white font-semibold px-8 py-4 rounded-xl text-lg hover:bg-white/10 transition-colors"
          >
            Ver Preços
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-8 max-w-2xl mx-auto">
          {[
            { value: "2min", label: "Campanha criada" },
            { value: "3x", label: "ROAS médio" },
            { value: "100%", label: "Automatizado" },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-4xl font-black text-white">{stat.value}</div>
              <div className="text-primary-300 text-sm mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Features */}
      <div className="bg-white py-24">
        <div className="max-w-7xl mx-auto px-8">
          <h2 className="text-4xl font-bold text-center text-gray-900 mb-4">
            Tudo o que precisa para escalar
          </h2>
          <p className="text-center text-gray-500 mb-16 max-w-xl mx-auto">
            Plataforma completa de marketing com IA, do criativo à otimização em tempo real.
          </p>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature) => (
              <div key={feature.title} className="p-6 rounded-2xl border border-gray-100 hover:shadow-lg transition-shadow">
                <div className="w-12 h-12 rounded-xl bg-primary-50 flex items-center justify-center text-2xl mb-4">
                  {feature.icon}
                </div>
                <h3 className="font-bold text-gray-900 text-lg mb-2">{feature.title}</h3>
                <p className="text-gray-500 text-sm">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Pricing Preview */}
      <div className="bg-gray-50 py-24">
        <div className="max-w-7xl mx-auto px-8 text-center">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">Preços simples e transparentes</h2>
          <p className="text-gray-500 mb-12">Comece grátis. Escale quando precisar.</p>

          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`rounded-2xl p-8 ${plan.featured ? "bg-primary-600 text-white shadow-2xl scale-105" : "bg-white border border-gray-200"}`}
              >
                <div className={`text-sm font-semibold mb-2 ${plan.featured ? "text-primary-200" : "text-primary-600"}`}>
                  {plan.name}
                </div>
                <div className={`text-4xl font-black mb-1 ${plan.featured ? "text-white" : "text-gray-900"}`}>
                  {plan.price}
                  <span className={`text-lg font-normal ${plan.featured ? "text-primary-200" : "text-gray-500"}`}>/mês</span>
                </div>
                <p className={`text-sm mb-6 ${plan.featured ? "text-primary-100" : "text-gray-500"}`}>
                  {plan.description}
                </p>
                <Link
                  href="/auth/register"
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
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12 px-8 text-center">
        <div className="flex items-center justify-center gap-2 mb-4">
          <div className="w-6 h-6 bg-primary-600 rounded flex items-center justify-center">
            <span className="text-white font-bold text-xs">AI</span>
          </div>
          <span className="text-white font-semibold">Marketing AI</span>
        </div>
        <p className="text-sm">© 2025 Marketing AI SaaS. Todos os direitos reservados.</p>
      </footer>
    </div>
  );
}

const features = [
  {
    icon: "🤖",
    title: "Creative AI",
    description: "Geração automática de copy, imagens e vídeos otimizados para conversão com GPT-4 e DALL-E.",
  },
  {
    icon: "📊",
    title: "Multi-Plataforma",
    description: "Publique e otimize campanhas em Meta Ads, Google Ads e TikTok Ads a partir de um só lugar.",
  },
  {
    icon: "🎯",
    title: "Audiências Inteligentes",
    description: "IA sugere e cria audiências precisas baseadas no seu produto e nicho.",
  },
  {
    icon: "📈",
    title: "Analytics em Tempo Real",
    description: "Dashboard com ROAS, CTR, CPA e todas as métricas que importam, atualizadas automaticamente.",
  },
  {
    icon: "💸",
    title: "Otimização de Budget",
    description: "Agentes IA redistribuem o budget entre campanhas para maximizar o ROAS automaticamente.",
  },
  {
    icon: "🏷️",
    title: "White-Label",
    description: "Ofereça a plataforma com a sua marca para os seus clientes de agência.",
  },
];

const plans = [
  {
    name: "Free",
    price: "0€",
    description: "1 campanha. Ideal para testar.",
    cta: "Começar Grátis",
    featured: false,
  },
  {
    name: "Pro",
    price: "49€",
    description: "10 campanhas. Para quem está a crescer.",
    cta: "Começar Pro",
    featured: true,
  },
  {
    name: "Growth",
    price: "149€",
    description: "Campanhas ilimitadas. Para escalar.",
    cta: "Escalar Agora",
    featured: false,
  },
];
