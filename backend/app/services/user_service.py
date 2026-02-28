from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import Optional
from fastapi import HTTPException

from app.models.user import User, PlanType
from app.schemas.user import UserCreate, UserUpdate
from app.core.security import get_password_hash, verify_password


class UserService:
    @staticmethod
    async def get_by_id(db: AsyncSession, user_id: int) -> Optional[User]:
        result = await db.execute(select(User).where(User.id == user_id))
        return result.scalar_one_or_none()

    @staticmethod
    async def get_by_email(db: AsyncSession, email: str) -> Optional[User]:
        result = await db.execute(select(User).where(User.email == email))
        return result.scalar_one_or_none()

    @staticmethod
    async def create(db: AsyncSession, data: UserCreate) -> User:
        existing = await UserService.get_by_email(db, data.email)
        if existing:
            raise HTTPException(status_code=409, detail="Email already registered")

        user = User(
            email=data.email,
            hashed_password=get_password_hash(data.password),
            full_name=data.full_name,
            company_name=data.company_name,
            plan=PlanType.FREE,
        )
        db.add(user)
        await db.flush()
        await db.refresh(user)
        return user

    @staticmethod
    async def authenticate(db: AsyncSession, email: str, password: str) -> Optional[User]:
        user = await UserService.get_by_email(db, email)
        if not user or not verify_password(password, user.hashed_password):
            return None
        return user

    @staticmethod
    async def update(db: AsyncSession, user: User, data: UserUpdate) -> User:
        if data.full_name is not None:
            user.full_name = data.full_name
        if data.company_name is not None:
            user.company_name = data.company_name
        if data.password is not None:
            user.hashed_password = get_password_hash(data.password)
        await db.flush()
        await db.refresh(user)
        return user

    @staticmethod
    async def update_plan(db: AsyncSession, user: User, plan: PlanType) -> User:
        user.plan = plan
        await db.flush()
        await db.refresh(user)
        return user
