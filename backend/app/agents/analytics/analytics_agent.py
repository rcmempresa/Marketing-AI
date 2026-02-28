"""
Analytics & Optimization Agent - Monitors campaigns and drives intelligent optimizations.
MVP: Calculates metrics, generates recommendations and triggers alerts.
"""
import logging
from typing import Optional
from datetime import datetime, date, timedelta
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.models.campaign import Campaign, CampaignStatus
from app.models.metrics import CampaignMetric

logger = logging.getLogger(__name__)


class AnalyticsAgent:
    """
    AI Agent for campaign analytics and optimization.

    Capabilities:
    - Real-time performance monitoring
    - ROAS calculation and trend analysis
    - Budget optimization recommendations
    - Anomaly detection (spend spikes, CTR drops)
    - Automated pause/resume based on KPIs
    - Performance reports generation
    """

    async def calculate_campaign_stats(
        self, db: AsyncSession, campaign_id: int, days: int = 30
    ) -> dict:
        """Calculate aggregated campaign statistics."""
        since = date.today() - timedelta(days=days)

        result = await db.execute(
            select(
                func.sum(CampaignMetric.impressions).label("total_impressions"),
                func.sum(CampaignMetric.clicks).label("total_clicks"),
                func.sum(CampaignMetric.conversions).label("total_conversions"),
                func.sum(CampaignMetric.spend).label("total_spend"),
                func.sum(CampaignMetric.revenue).label("total_revenue"),
                func.avg(CampaignMetric.roas).label("avg_roas"),
                func.avg(CampaignMetric.ctr).label("avg_ctr"),
                func.avg(CampaignMetric.cpc).label("avg_cpc"),
                func.avg(CampaignMetric.cpa).label("avg_cpa"),
                func.sum(CampaignMetric.performance_fee).label("total_fee"),
            ).where(
                CampaignMetric.campaign_id == campaign_id,
                CampaignMetric.date >= since,
            )
        )
        row = result.one_or_none()

        if not row or not row.total_spend:
            return self._empty_stats()

        total_spend = float(row.total_spend or 0)
        total_revenue = float(row.total_revenue or 0)

        return {
            "total_impressions": int(row.total_impressions or 0),
            "total_clicks": int(row.total_clicks or 0),
            "total_conversions": int(row.total_conversions or 0),
            "total_spend": round(total_spend, 2),
            "total_revenue": round(total_revenue, 2),
            "avg_roas": round(float(row.avg_roas or 0), 2),
            "avg_ctr": round(float(row.avg_ctr or 0), 4),
            "avg_cpc": round(float(row.avg_cpc or 0), 2),
            "avg_cpa": round(float(row.avg_cpa or 0), 2),
            "total_performance_fee": round(float(row.total_fee or 0), 2),
            "roi_percent": round((total_revenue - total_spend) / total_spend * 100, 1) if total_spend > 0 else 0,
        }

    async def get_user_dashboard_stats(self, db: AsyncSession, user_id: int) -> dict:
        """Get aggregated stats for user dashboard."""
        # Total campaigns
        total_campaigns_result = await db.execute(
            select(func.count(Campaign.id)).where(Campaign.user_id == user_id)
        )
        total_campaigns = total_campaigns_result.scalar() or 0

        # Active campaigns
        active_campaigns_result = await db.execute(
            select(func.count(Campaign.id)).where(
                Campaign.user_id == user_id,
                Campaign.status == CampaignStatus.ACTIVE,
            )
        )
        active_campaigns = active_campaigns_result.scalar() or 0

        # Metrics (last 30 days)
        campaign_ids_result = await db.execute(
            select(Campaign.id).where(Campaign.user_id == user_id)
        )
        campaign_ids = [row[0] for row in campaign_ids_result.fetchall()]

        since = date.today() - timedelta(days=30)
        metrics_result = await db.execute(
            select(
                func.sum(CampaignMetric.spend).label("total_spend"),
                func.sum(CampaignMetric.revenue).label("total_revenue"),
                func.sum(CampaignMetric.conversions).label("total_conversions"),
                func.avg(CampaignMetric.roas).label("avg_roas"),
                func.sum(CampaignMetric.performance_fee).label("total_fee"),
            ).where(
                CampaignMetric.campaign_id.in_(campaign_ids),
                CampaignMetric.date >= since,
            )
        )
        metrics = metrics_result.one_or_none()

        return {
            "total_campaigns": total_campaigns,
            "active_campaigns": active_campaigns,
            "total_spend": round(float(metrics.total_spend or 0), 2) if metrics else 0,
            "total_revenue": round(float(metrics.total_revenue or 0), 2) if metrics else 0,
            "total_conversions": int(metrics.total_conversions or 0) if metrics else 0,
            "avg_roas": round(float(metrics.avg_roas or 0), 2) if metrics else 0,
            "performance_fee_total": round(float(metrics.total_fee or 0), 2) if metrics else 0,
        }

    async def generate_recommendations(self, campaign_stats: dict) -> list[dict]:
        """Generate AI-powered optimization recommendations."""
        recommendations = []

        roas = campaign_stats.get("avg_roas", 0)
        ctr = campaign_stats.get("avg_ctr", 0)
        cpa = campaign_stats.get("avg_cpa", 0)
        spend = campaign_stats.get("total_spend", 0)

        if roas < 2.0 and spend > 50:
            recommendations.append({
                "type": "warning",
                "priority": "high",
                "title": "ROAS abaixo do objetivo",
                "description": f"ROAS atual: {roas:.2f}x. Objetivo mínimo: 2.0x",
                "action": "Reveja os criativos e o público-alvo. Considere pausar anúncios com baixo desempenho.",
                "impact": "alto",
            })

        if ctr < 0.01:  # Less than 1%
            recommendations.append({
                "type": "warning",
                "priority": "medium",
                "title": "CTR baixo detectado",
                "description": f"CTR: {ctr * 100:.2f}%. Benchmark: 1-3%",
                "action": "Teste novos criativos e headlines. Use A/B testing para otimizar.",
                "impact": "médio",
            })

        if roas >= 4.0 and spend > 0:
            recommendations.append({
                "type": "success",
                "priority": "high",
                "title": "Excelente ROAS! Aumente o budget",
                "description": f"ROAS de {roas:.2f}x - campanha muito rentável!",
                "action": "Aumente o budget diário em 20-30% para escalar os resultados.",
                "impact": "alto",
            })

        if cpa > 50:
            recommendations.append({
                "type": "info",
                "priority": "medium",
                "title": "CPA elevado",
                "description": f"Custo por aquisição: €{cpa:.2f}",
                "action": "Otimize o funil de conversão. Verifique a landing page e o processo de checkout.",
                "impact": "médio",
            })

        return recommendations

    async def detect_anomalies(self, metrics_history: list[dict]) -> list[dict]:
        """Detect spending anomalies or performance issues."""
        anomalies = []

        if len(metrics_history) < 3:
            return anomalies

        recent_spend = metrics_history[-1].get("spend", 0)
        avg_spend = sum(m.get("spend", 0) for m in metrics_history[:-1]) / (len(metrics_history) - 1)

        if avg_spend > 0 and recent_spend > avg_spend * 2:
            anomalies.append({
                "type": "spend_spike",
                "severity": "high",
                "message": f"Gasto diário {recent_spend:.0f}% acima da média",
                "value": recent_spend,
                "baseline": avg_spend,
            })

        return anomalies

    def _empty_stats(self) -> dict:
        return {
            "total_impressions": 0,
            "total_clicks": 0,
            "total_conversions": 0,
            "total_spend": 0.0,
            "total_revenue": 0.0,
            "avg_roas": 0.0,
            "avg_ctr": 0.0,
            "avg_cpc": 0.0,
            "avg_cpa": 0.0,
            "total_performance_fee": 0.0,
            "roi_percent": 0.0,
        }


analytics_agent = AnalyticsAgent()
