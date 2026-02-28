from sqlalchemy import (
    Column, Integer, String, Float, Boolean, JSON,
    Enum as SAEnum, ForeignKey, Text, DateTime
)
from sqlalchemy.orm import relationship
import enum

from app.db.base import Base, TimestampMixin


class CampaignStatus(str, enum.Enum):
    DRAFT = "draft"
    GENERATING = "generating"
    READY = "ready"
    ACTIVE = "active"
    PAUSED = "paused"
    COMPLETED = "completed"
    FAILED = "failed"


class CampaignPlatform(str, enum.Enum):
    META = "meta"
    GOOGLE = "google"
    TIKTOK = "tiktok"


class CampaignObjective(str, enum.Enum):
    AWARENESS = "awareness"
    TRAFFIC = "traffic"
    CONVERSIONS = "conversions"
    SALES = "sales"
    LEADS = "leads"


class Campaign(Base, TimestampMixin):
    __tablename__ = "campaigns"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)

    name = Column(String(255), nullable=False)
    product_url = Column(String(2048), nullable=False)
    product_name = Column(String(255), nullable=True)
    product_description = Column(Text, nullable=True)
    niche = Column(String(100), nullable=True)

    platform = Column(SAEnum(CampaignPlatform), default=CampaignPlatform.META, nullable=False)
    objective = Column(SAEnum(CampaignObjective), default=CampaignObjective.CONVERSIONS, nullable=False)
    status = Column(SAEnum(CampaignStatus), default=CampaignStatus.DRAFT, nullable=False)

    # Budget
    daily_budget = Column(Float, nullable=True)
    total_budget = Column(Float, nullable=True)
    currency = Column(String(3), default="EUR", nullable=False)

    # AI-Generated Content
    generated_copy = Column(JSON, nullable=True)        # headlines, descriptions, CTAs
    generated_images = Column(JSON, nullable=True)      # list of image URLs
    generated_audiences = Column(JSON, nullable=True)  # targeting data

    # Platform Campaign IDs
    platform_campaign_id = Column(String(255), nullable=True)
    platform_adset_id = Column(String(255), nullable=True)
    platform_ad_id = Column(String(255), nullable=True)

    # Agent Tracking
    agent_run_id = Column(String(255), nullable=True)
    agent_logs = Column(JSON, nullable=True)

    # Target Audience
    target_audience = Column(JSON, nullable=True)
    target_location = Column(String(255), nullable=True)
    target_age_min = Column(Integer, default=18)
    target_age_max = Column(Integer, default=65)

    # Schedule
    start_date = Column(DateTime(timezone=True), nullable=True)
    end_date = Column(DateTime(timezone=True), nullable=True)

    # Relationships
    user = relationship("User", back_populates="campaigns")
    metrics = relationship("CampaignMetric", back_populates="campaign", cascade="all, delete-orphan")
    agent_runs = relationship("AgentRun", back_populates="campaign", cascade="all, delete-orphan")
