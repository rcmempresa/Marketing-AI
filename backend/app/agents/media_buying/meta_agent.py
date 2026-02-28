"""
Meta Ads Agent - Manages campaign creation and optimization on Meta (Facebook/Instagram).
MVP: Mock implementation with structure for real Meta Ads API integration.
"""
import logging
from typing import Optional
from datetime import datetime

from app.core.config import settings

logger = logging.getLogger(__name__)


class MetaAdsAgent:
    """
    Agent for Meta Ads (Facebook & Instagram) campaign management.

    Capabilities:
    - Campaign creation with AI-generated creatives
    - Audience targeting setup
    - Budget allocation and optimization
    - Real-time performance monitoring
    - Automatic A/B testing
    - Budget reallocation based on ROAS
    """

    def __init__(self):
        self.app_id = settings.META_APP_ID
        self.app_secret = settings.META_APP_SECRET
        self.access_token = settings.META_ACCESS_TOKEN
        self.api_version = "v21.0"
        self.base_url = f"https://graph.facebook.com/{self.api_version}"
        self._is_mock = not bool(self.access_token)

    async def create_campaign(
        self,
        ad_account_id: str,
        name: str,
        objective: str,
        daily_budget: float,
        copy: dict,
        images: list[str],
        audiences: dict,
        currency: str = "EUR",
    ) -> dict:
        """
        Create a complete Meta Ads campaign with AI-generated content.
        Returns campaign, adset, and ad IDs.
        """
        if self._is_mock:
            return await self._mock_create_campaign(name, objective, daily_budget)

        # Real Meta Ads API flow:
        # 1. Create Campaign
        campaign_id = await self._create_meta_campaign(
            ad_account_id, name, objective
        )
        # 2. Create Ad Set with targeting
        adset_id = await self._create_meta_adset(
            ad_account_id, campaign_id, daily_budget, audiences, currency
        )
        # 3. Upload creatives
        creative_ids = await self._upload_creatives(ad_account_id, copy, images)
        # 4. Create Ads
        ad_id = await self._create_meta_ad(ad_account_id, adset_id, creative_ids[0])

        return {
            "campaign_id": campaign_id,
            "adset_id": adset_id,
            "ad_id": ad_id,
            "status": "active",
            "platform": "meta",
        }

    async def _create_meta_campaign(
        self, ad_account_id: str, name: str, objective: str
    ) -> str:
        """Create Meta campaign via API."""
        import httpx

        objective_map = {
            "conversions": "OUTCOME_SALES",
            "traffic": "OUTCOME_TRAFFIC",
            "awareness": "OUTCOME_AWARENESS",
            "leads": "OUTCOME_LEADS",
        }

        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.base_url}/act_{ad_account_id}/campaigns",
                params={
                    "access_token": self.access_token,
                    "name": name,
                    "objective": objective_map.get(objective, "OUTCOME_SALES"),
                    "status": "PAUSED",  # Start paused for review
                    "special_ad_categories": "[]",
                },
            )
            data = response.json()
            return data.get("id", "")

    async def _create_meta_adset(
        self,
        ad_account_id: str,
        campaign_id: str,
        daily_budget: float,
        audiences: dict,
        currency: str,
    ) -> str:
        """Create Meta Ad Set with targeting."""
        import httpx
        import json

        targeting = {
            "age_min": audiences.get("demographics", {}).get("age_min", 18),
            "age_max": audiences.get("demographics", {}).get("age_max", 65),
            "interests": [
                {"id": "6003139266461", "name": interest}
                for interest in audiences.get("interests", [])[:3]
            ],
            "geo_locations": {"countries": ["PT"]},
        }

        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.base_url}/act_{ad_account_id}/adsets",
                params={
                    "access_token": self.access_token,
                    "campaign_id": campaign_id,
                    "name": f"AdSet - {campaign_id}",
                    "daily_budget": int(daily_budget * 100),  # cents
                    "billing_event": "IMPRESSIONS",
                    "optimization_goal": "CONVERSIONS",
                    "targeting": json.dumps(targeting),
                    "status": "PAUSED",
                },
            )
            data = response.json()
            return data.get("id", "")

    async def _upload_creatives(
        self, ad_account_id: str, copy: dict, images: list[str]
    ) -> list[str]:
        """Upload ad creatives to Meta."""
        # Simplified - real implementation would upload images and create ad creatives
        return [f"creative_{ad_account_id}_1"]

    async def _create_meta_ad(
        self, ad_account_id: str, adset_id: str, creative_id: str
    ) -> str:
        """Create Meta Ad."""
        import httpx

        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.base_url}/act_{ad_account_id}/ads",
                params={
                    "access_token": self.access_token,
                    "adset_id": adset_id,
                    "creative": f'{{"creative_id":"{creative_id}"}}',
                    "status": "PAUSED",
                    "name": f"Ad - {adset_id}",
                },
            )
            data = response.json()
            return data.get("id", "")

    async def get_campaign_insights(
        self,
        campaign_id: str,
        date_from: str,
        date_to: str,
    ) -> dict:
        """Get performance metrics from Meta Ads API."""
        if self._is_mock:
            return self._mock_insights(campaign_id)

        import httpx

        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.base_url}/{campaign_id}/insights",
                params={
                    "access_token": self.access_token,
                    "fields": "impressions,reach,clicks,ctr,cpc,spend,actions,action_values,frequency",
                    "time_range": f'{{"since":"{date_from}","until":"{date_to}"}}',
                },
            )
            return response.json()

    async def optimize_budget(
        self, campaign_id: str, current_roas: float, target_roas: float = 3.0
    ) -> dict:
        """
        AI-driven budget optimization.
        Increases budget if ROAS > target, decreases if below.
        """
        adjustment_factor = min(current_roas / target_roas, 1.5)  # Cap at +50%
        action = "increase" if current_roas >= target_roas else "decrease"

        return {
            "campaign_id": campaign_id,
            "action": action,
            "adjustment_factor": adjustment_factor,
            "current_roas": current_roas,
            "target_roas": target_roas,
            "recommendation": (
                f"{'Increase' if action == 'increase' else 'Decrease'} budget by "
                f"{abs(adjustment_factor - 1) * 100:.0f}%"
            ),
        }

    async def _mock_create_campaign(
        self, name: str, objective: str, daily_budget: float
    ) -> dict:
        """Mock campaign creation for development."""
        import random
        import string

        campaign_id = "".join(random.choices(string.digits, k=15))
        return {
            "campaign_id": f"mock_camp_{campaign_id}",
            "adset_id": f"mock_adset_{campaign_id}",
            "ad_id": f"mock_ad_{campaign_id}",
            "status": "active",
            "platform": "meta",
            "name": name,
            "objective": objective,
            "daily_budget": daily_budget,
            "_mock": True,
            "created_at": datetime.utcnow().isoformat(),
        }

    def _mock_insights(self, campaign_id: str) -> dict:
        """Mock insights for development."""
        import random

        spend = round(random.uniform(50, 500), 2)
        clicks = random.randint(100, 2000)
        impressions = random.randint(5000, 100000)
        conversions = random.randint(5, 100)

        return {
            "data": [
                {
                    "impressions": str(impressions),
                    "reach": str(int(impressions * 0.8)),
                    "clicks": str(clicks),
                    "ctr": str(round(clicks / impressions * 100, 2)),
                    "cpc": str(round(spend / clicks, 2)),
                    "spend": str(spend),
                    "frequency": str(round(random.uniform(1.2, 3.5), 2)),
                    "actions": [{"action_type": "purchase", "value": str(conversions)}],
                    "action_values": [
                        {"action_type": "purchase", "value": str(round(spend * random.uniform(2, 8), 2))}
                    ],
                }
            ],
            "_mock": True,
        }


meta_agent = MetaAdsAgent()
