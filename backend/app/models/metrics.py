from sqlalchemy import Column, Integer, String, Float, Date, ForeignKey, JSON
from sqlalchemy.orm import relationship

from app.db.base import Base, TimestampMixin


class CampaignMetric(Base, TimestampMixin):
    __tablename__ = "campaign_metrics"

    id = Column(Integer, primary_key=True, index=True)
    campaign_id = Column(Integer, ForeignKey("campaigns.id", ondelete="CASCADE"), nullable=False)

    date = Column(Date, nullable=False)

    # Reach & Impressions
    impressions = Column(Integer, default=0)
    reach = Column(Integer, default=0)
    frequency = Column(Float, default=0.0)

    # Engagement
    clicks = Column(Integer, default=0)
    ctr = Column(Float, default=0.0)          # Click-Through Rate
    cpc = Column(Float, default=0.0)          # Cost Per Click

    # Conversions
    conversions = Column(Integer, default=0)
    conversion_rate = Column(Float, default=0.0)
    cpa = Column(Float, default=0.0)          # Cost Per Acquisition

    # Revenue
    spend = Column(Float, default=0.0)
    revenue = Column(Float, default=0.0)
    roas = Column(Float, default=0.0)         # Return On Ad Spend

    # Performance Fee
    performance_fee = Column(Float, default=0.0)

    # Raw data from platform
    raw_data = Column(JSON, nullable=True)

    # Relationships
    campaign = relationship("Campaign", back_populates="metrics")
