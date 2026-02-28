from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc
from typing import Optional
from fastapi import HTTPException, BackgroundTasks

from app.models.campaign import Campaign, CampaignStatus, CampaignPlatform
from app.models.user import User, PlanType
from app.schemas.campaign import CampaignCreate, CampaignUpdate
from app.core.config import settings


PLAN_LIMITS = {
    PlanType.FREE: settings.PLAN_FREE_CAMPAIGN_LIMIT,
    PlanType.PRO: settings.PLAN_PRO_CAMPAIGN_LIMIT,
    PlanType.GROWTH: settings.PLAN_GROWTH_CAMPAIGN_LIMIT,
    PlanType.WHITE_LABEL: settings.PLAN_GROWTH_CAMPAIGN_LIMIT,
}


class CampaignService:
    @staticmethod
    async def check_campaign_limit(db: AsyncSession, user: User) -> None:
        """Enforce campaign limits based on subscription plan."""
        limit = PLAN_LIMITS.get(user.plan, 1)
        if limit == -1:  # unlimited
            return

        count_result = await db.execute(
            select(func.count(Campaign.id)).where(
                Campaign.user_id == user.id,
                Campaign.status.not_in([CampaignStatus.COMPLETED, CampaignStatus.FAILED]),
            )
        )
        current_count = count_result.scalar() or 0

        if current_count >= limit:
            raise HTTPException(
                status_code=403,
                detail=f"Campaign limit reached for {user.plan.value} plan ({limit} campaigns). "
                       f"Upgrade to create more campaigns.",
            )

    @staticmethod
    async def create(
        db: AsyncSession,
        user: User,
        data: CampaignCreate,
        background_tasks: BackgroundTasks,
    ) -> Campaign:
        await CampaignService.check_campaign_limit(db, user)

        # Auto-generate name if not provided
        name = data.name or f"Campanha {data.platform.value.title()} - {data.product_url[:30]}..."

        campaign = Campaign(
            user_id=user.id,
            name=name,
            product_url=str(data.product_url),
            platform=data.platform,
            objective=data.objective,
            daily_budget=data.daily_budget,
            total_budget=data.total_budget,
            target_location=data.target_location,
            target_age_min=data.target_age_min,
            target_age_max=data.target_age_max,
            niche=data.niche,
            status=CampaignStatus.DRAFT,
        )
        db.add(campaign)
        await db.flush()
        await db.refresh(campaign)

        # Launch AI pipeline in background
        background_tasks.add_task(
            CampaignService._run_ai_pipeline, db, campaign.id, user.id
        )

        return campaign

    @staticmethod
    async def _run_ai_pipeline(db: AsyncSession, campaign_id: int, user_id: int) -> None:
        """Background task: run AI agents pipeline."""
        from app.agents.orchestrator import orchestrator
        from app.db.session import AsyncSessionLocal

        async with AsyncSessionLocal() as session:
            result = await session.execute(
                select(Campaign).where(Campaign.id == campaign_id)
            )
            campaign = result.scalar_one_or_none()
            if campaign:
                await orchestrator.run_campaign_pipeline(session, campaign, user_id)

    @staticmethod
    async def get_by_id(
        db: AsyncSession, campaign_id: int, user_id: int
    ) -> Optional[Campaign]:
        result = await db.execute(
            select(Campaign).where(
                Campaign.id == campaign_id,
                Campaign.user_id == user_id,
            )
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def list_campaigns(
        db: AsyncSession,
        user_id: int,
        page: int = 1,
        page_size: int = 20,
        status: Optional[CampaignStatus] = None,
    ) -> tuple[list[Campaign], int]:
        query = select(Campaign).where(Campaign.user_id == user_id)
        count_query = select(func.count(Campaign.id)).where(Campaign.user_id == user_id)

        if status:
            query = query.where(Campaign.status == status)
            count_query = count_query.where(Campaign.status == status)

        query = query.order_by(desc(Campaign.created_at))
        query = query.offset((page - 1) * page_size).limit(page_size)

        results = await db.execute(query)
        count_result = await db.execute(count_query)

        return results.scalars().all(), count_result.scalar() or 0

    @staticmethod
    async def update(
        db: AsyncSession,
        campaign: Campaign,
        data: CampaignUpdate,
    ) -> Campaign:
        if data.name is not None:
            campaign.name = data.name
        if data.daily_budget is not None:
            campaign.daily_budget = data.daily_budget
        if data.total_budget is not None:
            campaign.total_budget = data.total_budget
        if data.status is not None:
            campaign.status = data.status
        await db.flush()
        await db.refresh(campaign)
        return campaign

    @staticmethod
    async def delete(db: AsyncSession, campaign: Campaign) -> None:
        await db.delete(campaign)
        await db.flush()
