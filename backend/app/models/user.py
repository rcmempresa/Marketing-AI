from sqlalchemy import Column, Integer, String, Boolean, Enum as SAEnum, ForeignKey, Text
from sqlalchemy.orm import relationship
import enum

from app.db.base import Base, TimestampMixin


class PlanType(str, enum.Enum):
    FREE = "free"
    PRO = "pro"
    GROWTH = "growth"
    WHITE_LABEL = "white_label"


class UserRole(str, enum.Enum):
    USER = "user"
    AGENCY = "agency"
    ADMIN = "admin"


class User(Base, TimestampMixin):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(255), nullable=True)
    company_name = Column(String(255), nullable=True)
    role = Column(SAEnum(UserRole), default=UserRole.USER, nullable=False)
    plan = Column(SAEnum(PlanType), default=PlanType.FREE, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    is_superuser = Column(Boolean, default=False, nullable=False)
    is_verified = Column(Boolean, default=False, nullable=False)

    # White-label tenant
    tenant_id = Column(String(100), unique=True, nullable=True)
    tenant_domain = Column(String(255), nullable=True)

    # Stripe
    stripe_customer_id = Column(String(255), nullable=True)
    stripe_subscription_id = Column(String(255), nullable=True)

    # Relationships
    campaigns = relationship("Campaign", back_populates="user", cascade="all, delete-orphan")
    subscriptions = relationship("Subscription", back_populates="user", cascade="all, delete-orphan")
    api_keys = relationship("APIKey", back_populates="user", cascade="all, delete-orphan")
