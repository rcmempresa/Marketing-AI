from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks, Query
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Optional

from app.db.session import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.campaign import CampaignStatus
from app.schemas.campaign import (
    CampaignCreate,
    CampaignUpdate,
    CampaignResponse,
    CampaignListResponse,
    DashboardStats,
)
from app.services.campaign_service import CampaignService
from app.agents.analytics.analytics_agent import analytics_agent

router = APIRouter(prefix="/campaigns", tags=["Campaigns"])


@router.post("", response_model=CampaignResponse, status_code=201)
async def create_campaign(
    data: CampaignCreate,
    background_tasks: BackgroundTasks,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    Create a new AI-powered campaign.

    Provide a product URL and budget — the AI agents will:
    1. Analyze the product page
    2. Generate optimized ad copy, images, and audiences
    3. Create and launch the campaign on the selected platform
    """
    campaign = await CampaignService.create(db, current_user, data, background_tasks)
    return CampaignResponse.model_validate(campaign)


@router.get("", response_model=CampaignListResponse)
async def list_campaigns(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    status: Optional[CampaignStatus] = None,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """List all campaigns for the authenticated user."""
    campaigns, total = await CampaignService.list_campaigns(
        db, current_user.id, page, page_size, status
    )
    return CampaignListResponse(
        items=[CampaignResponse.model_validate(c) for c in campaigns],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.get("/dashboard", response_model=DashboardStats)
async def get_dashboard_stats(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get aggregated performance stats for the user dashboard."""
    stats = await analytics_agent.get_user_dashboard_stats(db, current_user.id)
    return DashboardStats(**stats)


@router.get("/{campaign_id}", response_model=CampaignResponse)
async def get_campaign(
    campaign_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get details of a specific campaign."""
    campaign = await CampaignService.get_by_id(db, campaign_id, current_user.id)
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")
    return CampaignResponse.model_validate(campaign)


@router.put("/{campaign_id}", response_model=CampaignResponse)
async def update_campaign(
    campaign_id: int,
    data: CampaignUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Update campaign settings (budget, status, name)."""
    campaign = await CampaignService.get_by_id(db, campaign_id, current_user.id)
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")
    updated = await CampaignService.update(db, campaign, data)
    return CampaignResponse.model_validate(updated)


@router.delete("/{campaign_id}", status_code=204)
async def delete_campaign(
    campaign_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete a campaign and all associated data."""
    campaign = await CampaignService.get_by_id(db, campaign_id, current_user.id)
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")
    await CampaignService.delete(db, campaign)


@router.get("/{campaign_id}/analytics")
async def get_campaign_analytics(
    campaign_id: int,
    days: int = Query(30, ge=1, le=365),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get detailed analytics for a campaign."""
    campaign = await CampaignService.get_by_id(db, campaign_id, current_user.id)
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")

    stats = await analytics_agent.calculate_campaign_stats(db, campaign_id, days)
    recommendations = await analytics_agent.generate_recommendations(stats)

    return {
        "campaign_id": campaign_id,
        "period_days": days,
        "stats": stats,
        "recommendations": recommendations,
    }


@router.post("/{campaign_id}/regenerate")
async def regenerate_campaign(
    campaign_id: int,
    background_tasks: BackgroundTasks,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Re-run the AI pipeline to regenerate creatives for a campaign."""
    campaign = await CampaignService.get_by_id(db, campaign_id, current_user.id)
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")

    background_tasks.add_task(
        CampaignService._run_ai_pipeline, db, campaign.id, current_user.id
    )

    return {"message": "AI pipeline started. Campaign creatives will be regenerated.", "campaign_id": campaign_id}
