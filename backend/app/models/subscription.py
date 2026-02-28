from sqlalchemy import Column, Integer, String, Float, Boolean, Enum as SAEnum, ForeignKey, DateTime
from sqlalchemy.orm import relationship
import enum

from app.db.base import Base, TimestampMixin


class SubscriptionStatus(str, enum.Enum):
    ACTIVE = "active"
    PAST_DUE = "past_due"
    CANCELED = "canceled"
    TRIALING = "trialing"
    INCOMPLETE = "incomplete"


class Subscription(Base, TimestampMixin):
    __tablename__ = "subscriptions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)

    plan = Column(String(50), nullable=False)
    status = Column(SAEnum(SubscriptionStatus), default=SubscriptionStatus.ACTIVE, nullable=False)
    amount = Column(Float, nullable=False)
    currency = Column(String(3), default="EUR", nullable=False)

    stripe_subscription_id = Column(String(255), nullable=True)
    stripe_price_id = Column(String(255), nullable=True)

    current_period_start = Column(DateTime(timezone=True), nullable=True)
    current_period_end = Column(DateTime(timezone=True), nullable=True)
    trial_end = Column(DateTime(timezone=True), nullable=True)
    canceled_at = Column(DateTime(timezone=True), nullable=True)

    # White-Label specific
    max_clients = Column(Integer, nullable=True)

    user = relationship("User", back_populates="subscriptions")


class Payment(Base, TimestampMixin):
    __tablename__ = "payments"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    subscription_id = Column(Integer, ForeignKey("subscriptions.id", ondelete="SET NULL"), nullable=True)

    amount = Column(Float, nullable=False)
    currency = Column(String(3), default="EUR", nullable=False)
    status = Column(String(50), nullable=False)  # succeeded, failed, pending
    payment_type = Column(String(50), nullable=False)  # subscription, performance_fee, marketplace

    stripe_payment_intent_id = Column(String(255), nullable=True)
    description = Column(String(500), nullable=True)

    metadata_ = Column("metadata", String, nullable=True)
