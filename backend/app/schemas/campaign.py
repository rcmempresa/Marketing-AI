from pydantic import BaseModel, HttpUrl, Field
from typing import Optional, List, Dict, Any
from datetime import datetime

from app.models.campaign import CampaignStatus, CampaignPlatform, CampaignObjective


class CampaignCreate(BaseModel):
    product_url: str = Field(..., description="URL of the product to advertise")
    name: Optional[str] = None
    platform: CampaignPlatform = CampaignPlatform.META
    objective: CampaignObjective = CampaignObjective.CONVERSIONS
    daily_budget: float = Field(..., gt=0, description="Daily budget in EUR")
    total_budget: Optional[float] = None
    target_location: Optional[str] = "Portugal"
    target_age_min: int = Field(18, ge=13, le=65)
    target_age_max: int = Field(65, ge=13, le=65)
    niche: Optional[str] = None


class CampaignUpdate(BaseModel):
    name: Optional[str] = None
    daily_budget: Optional[float] = Field(None, gt=0)
    total_budget: Optional[float] = None
    status: Optional[CampaignStatus] = None


class CampaignResponse(BaseModel):
    id: int
    user_id: int
    name: str
    product_url: str
    product_name: Optional[str] = None
    product_description: Optional[str] = None
    niche: Optional[str] = None
    platform: CampaignPlatform
    objective: CampaignObjective
    status: CampaignStatus
    daily_budget: Optional[float] = None
    total_budget: Optional[float] = None
    currency: str
    generated_copy: Optional[Dict[str, Any]] = None
    generated_images: Optional[List[str]] = None
    generated_audiences: Optional[Dict[str, Any]] = None
    platform_campaign_id: Optional[str] = None
    agent_run_id: Optional[str] = None
    target_location: Optional[str] = None
    target_age_min: Optional[int] = None
    target_age_max: Optional[int] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class CampaignListResponse(BaseModel):
    items: List[CampaignResponse]
    total: int
    page: int
    page_size: int


class MetricResponse(BaseModel):
    date: str
    impressions: int
    reach: int
    clicks: int
    ctr: float
    cpc: float
    conversions: int
    conversion_rate: float
    cpa: float
    spend: float
    revenue: float
    roas: float
    performance_fee: float

    class Config:
        from_attributes = True


class DashboardStats(BaseModel):
    total_campaigns: int
    active_campaigns: int
    total_spend: float
    total_revenue: float
    avg_roas: float
    total_conversions: int
    performance_fee_total: float
