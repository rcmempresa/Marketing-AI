from pydantic import BaseModel
from typing import Optional
from datetime import datetime

from app.models.subscription import SubscriptionStatus


class PlanInfo(BaseModel):
    name: str
    price: float
    currency: str
    campaign_limit: int
    features: list[str]


class SubscriptionCreate(BaseModel):
    plan: str  # free, pro, growth, white_label
    payment_method_id: Optional[str] = None  # Stripe payment method


class SubscriptionResponse(BaseModel):
    id: int
    plan: str
    status: SubscriptionStatus
    amount: float
    currency: str
    current_period_start: Optional[datetime] = None
    current_period_end: Optional[datetime] = None
    stripe_subscription_id: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class PaymentResponse(BaseModel):
    id: int
    amount: float
    currency: str
    status: str
    payment_type: str
    description: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


PLANS = {
    "free": PlanInfo(
        name="Free",
        price=0.0,
        currency="EUR",
        campaign_limit=1,
        features=[
            "1 campanha ativa",
            "Meta Ads básico",
            "Dashboard analytics",
            "Suporte por email",
        ],
    ),
    "pro": PlanInfo(
        name="Pro",
        price=49.0,
        currency="EUR",
        campaign_limit=10,
        features=[
            "10 campanhas ativas",
            "Meta Ads + Google Ads",
            "Creative AI (copy + imagens)",
            "Analytics avançados",
            "A/B Testing automático",
            "Suporte prioritário",
        ],
    ),
    "growth": PlanInfo(
        name="Growth",
        price=149.0,
        currency="EUR",
        campaign_limit=-1,
        features=[
            "Campanhas ilimitadas",
            "Meta + Google + TikTok Ads",
            "Creative AI full (copy + imagens + vídeo)",
            "Analytics em tempo real",
            "Otimização automática de budget",
            "White-label básico",
            "API access",
            "Suporte dedicado",
        ],
    ),
    "white_label_10": PlanInfo(
        name="White Label (10 clientes)",
        price=299.0,
        currency="EUR",
        campaign_limit=-1,
        features=[
            "Até 10 clientes",
            "Branding personalizado",
            "Dashboard white-label",
            "Todas as features Growth",
            "Account manager dedicado",
        ],
    ),
    "white_label_25": PlanInfo(
        name="White Label (25 clientes)",
        price=499.0,
        currency="EUR",
        campaign_limit=-1,
        features=[
            "Até 25 clientes",
            "Branding personalizado",
            "Dashboard white-label",
            "API completa",
            "Todas as features Growth",
            "Account manager dedicado",
            "SLA 99.9%",
        ],
    ),
}
