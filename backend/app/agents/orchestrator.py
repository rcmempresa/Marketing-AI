"""
Campaign Orchestrator - Coordinates all AI agents to create and manage campaigns end-to-end.
This is the main entry point for the AI pipeline.
"""
import logging
from datetime import datetime
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.campaign import Campaign, CampaignStatus
from app.models.agent import AgentRun, AgentType, AgentStatus
from app.agents.creative.creative_agent import creative_agent
from app.agents.media_buying.meta_agent import meta_agent
from app.core.config import settings

logger = logging.getLogger(__name__)


class CampaignOrchestrator:
    """
    Orchestrates the full campaign creation pipeline:

    1. Creative Agent → Analyze product URL, generate copy + images + audiences
    2. Media Buying Agent → Create campaign on platform (Meta/Google/TikTok)
    3. Analytics Agent → Set up monitoring and KPIs
    4. Return campaign IDs and status

    Future: Add approval workflow, A/B test setup, scheduled optimization loops.
    """

    async def run_campaign_pipeline(
        self,
        db: AsyncSession,
        campaign: Campaign,
        user_id: int,
    ) -> Campaign:
        """
        Full pipeline: URL → AI Analysis → Creative Generation → Campaign Launch.
        """
        run_start = datetime.utcnow()
        logs = []

        # Update status to generating
        campaign.status = CampaignStatus.GENERATING
        campaign.agent_run_id = f"run_{campaign.id}_{int(run_start.timestamp())}"
        await db.commit()

        # === STEP 1: Creative Agent ===
        logs.append({"step": "creative_agent", "status": "started", "time": datetime.utcnow().isoformat()})
        agent_run = AgentRun(
            campaign_id=campaign.id,
            user_id=user_id,
            agent_type=AgentType.CREATIVE,
            task_name="generate_campaign_creatives",
            task_input={"product_url": campaign.product_url, "niche": campaign.niche},
            status=AgentStatus.RUNNING,
            started_at=datetime.utcnow().isoformat(),
        )
        db.add(agent_run)
        await db.flush()

        try:
            # Analyze product
            product_info = await creative_agent.analyze_product(campaign.product_url)

            # Generate copy
            copy = await creative_agent.generate_copy(
                product_url=campaign.product_url,
                product_name=campaign.product_name,
                product_description=campaign.product_description,
                niche=campaign.niche,
                platform=campaign.platform.value,
                objective=campaign.objective.value,
            )

            # Generate images
            images = await creative_agent.generate_images(
                product_name=campaign.product_name or "produto",
                niche=campaign.niche or "e-commerce",
                count=3,
            )

            # Generate audiences
            audiences = await creative_agent.generate_audiences(
                product_url=campaign.product_url,
                niche=campaign.niche or "e-commerce",
                platform=campaign.platform.value,
            )

            # Update campaign with generated content
            campaign.generated_copy = copy
            campaign.generated_images = images
            campaign.generated_audiences = audiences

            # Update agent run
            agent_run.status = AgentStatus.SUCCESS
            agent_run.task_output = {"copy_generated": True, "images_count": len(images)}
            agent_run.completed_at = datetime.utcnow().isoformat()
            logs.append({"step": "creative_agent", "status": "completed", "time": datetime.utcnow().isoformat()})

        except Exception as e:
            logger.error(f"Creative agent failed for campaign {campaign.id}: {e}")
            agent_run.status = AgentStatus.FAILED
            agent_run.error_message = str(e)
            campaign.status = CampaignStatus.FAILED
            campaign.agent_logs = logs
            await db.commit()
            return campaign

        # === STEP 2: Media Buying Agent ===
        logs.append({"step": "media_buying_agent", "status": "started", "time": datetime.utcnow().isoformat()})
        media_run = AgentRun(
            campaign_id=campaign.id,
            user_id=user_id,
            agent_type=AgentType.MEDIA_BUYING,
            task_name="create_meta_campaign",
            task_input={"platform": campaign.platform.value},
            status=AgentStatus.RUNNING,
            started_at=datetime.utcnow().isoformat(),
        )
        db.add(media_run)
        await db.flush()

        try:
            platform_result = await meta_agent.create_campaign(
                ad_account_id="act_default",
                name=campaign.name,
                objective=campaign.objective.value,
                daily_budget=campaign.daily_budget or 10.0,
                copy=copy,
                images=images,
                audiences=audiences,
                currency=campaign.currency,
            )

            campaign.platform_campaign_id = platform_result.get("campaign_id")
            campaign.platform_adset_id = platform_result.get("adset_id")
            campaign.platform_ad_id = platform_result.get("ad_id")
            campaign.status = CampaignStatus.ACTIVE

            media_run.status = AgentStatus.SUCCESS
            media_run.task_output = platform_result
            media_run.completed_at = datetime.utcnow().isoformat()
            logs.append({"step": "media_buying_agent", "status": "completed", "time": datetime.utcnow().isoformat()})

        except Exception as e:
            logger.error(f"Media buying agent failed for campaign {campaign.id}: {e}")
            media_run.status = AgentStatus.FAILED
            media_run.error_message = str(e)
            campaign.status = CampaignStatus.READY  # Ready but not launched
            logs.append({"step": "media_buying_agent", "status": "failed", "error": str(e)})

        # Finalize
        campaign.agent_logs = logs
        duration = (datetime.utcnow() - run_start).total_seconds()
        logger.info(
            f"Campaign pipeline completed for {campaign.id} in {duration:.2f}s. "
            f"Status: {campaign.status}"
        )

        await db.commit()
        await db.refresh(campaign)
        return campaign


orchestrator = CampaignOrchestrator()
