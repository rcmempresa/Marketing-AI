from sqlalchemy import Column, Integer, String, Float, Boolean, Enum as SAEnum, ForeignKey, JSON, Text
from sqlalchemy.orm import relationship
import enum

from app.db.base import Base, TimestampMixin


class AgentType(str, enum.Enum):
    CREATIVE = "creative"
    MEDIA_BUYING = "media_buying"
    ANALYTICS = "analytics"
    ORCHESTRATOR = "orchestrator"


class AgentStatus(str, enum.Enum):
    PENDING = "pending"
    RUNNING = "running"
    SUCCESS = "success"
    FAILED = "failed"
    CANCELED = "canceled"


class AgentRun(Base, TimestampMixin):
    __tablename__ = "agent_runs"

    id = Column(Integer, primary_key=True, index=True)
    campaign_id = Column(Integer, ForeignKey("campaigns.id", ondelete="CASCADE"), nullable=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)

    agent_type = Column(SAEnum(AgentType), nullable=False)
    status = Column(SAEnum(AgentStatus), default=AgentStatus.PENDING, nullable=False)

    # Task definition
    task_name = Column(String(255), nullable=False)
    task_input = Column(JSON, nullable=True)
    task_output = Column(JSON, nullable=True)

    # Execution details
    started_at = Column(String(50), nullable=True)
    completed_at = Column(String(50), nullable=True)
    duration_seconds = Column(Float, nullable=True)

    # Token usage and cost
    tokens_used = Column(Integer, default=0)
    api_cost = Column(Float, default=0.0)

    error_message = Column(Text, nullable=True)
    logs = Column(JSON, nullable=True)

    # Relationships
    campaign = relationship("Campaign", back_populates="agent_runs")


class APIKey(Base, TimestampMixin):
    __tablename__ = "api_keys"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)

    name = Column(String(255), nullable=False)
    key_hash = Column(String(255), nullable=False, unique=True)
    key_prefix = Column(String(10), nullable=False)  # First 8 chars for display
    is_active = Column(Boolean, default=True)
    last_used_at = Column(String(50), nullable=True)
    permissions = Column(JSON, nullable=True)

    user = relationship("User", back_populates="api_keys")
