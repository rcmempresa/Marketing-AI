from fastapi import APIRouter, Depends, HTTPException, Request, Header
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import Optional
import stripe
import json

from app.db.session import get_db
from app.core.security import get_current_user
from app.core.config import settings
from app.models.user import User, PlanType
from app.models.subscription import Subscription, SubscriptionStatus, Payment
from app.schemas.subscription import SubscriptionCreate, SubscriptionResponse, PaymentResponse, PLANS
from app.services.user_service import UserService

router = APIRouter(prefix="/subscriptions", tags=["Subscriptions"])

stripe.api_key = settings.STRIPE_SECRET_KEY


@router.get("/plans")
async def list_plans():
    """List all available subscription plans and pricing."""
    return {
        "plans": [
            {
                "id": plan_id,
                **plan.model_dump(),
            }
            for plan_id, plan in PLANS.items()
        ]
    }


@router.get("/current", response_model=Optional[SubscriptionResponse])
async def get_current_subscription(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get the current user's active subscription."""
    result = await db.execute(
        select(Subscription).where(
            Subscription.user_id == current_user.id,
            Subscription.status == SubscriptionStatus.ACTIVE,
        )
    )
    subscription = result.scalar_one_or_none()
    if not subscription:
        return None
    return SubscriptionResponse.model_validate(subscription)


@router.post("/subscribe")
async def create_subscription(
    data: SubscriptionCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    Create a new subscription via Stripe.
    Returns a Stripe checkout session URL for payment.
    """
    if data.plan not in PLANS:
        raise HTTPException(status_code=400, detail=f"Invalid plan: {data.plan}")

    plan_info = PLANS[data.plan]

    if plan_info.price == 0:
        # Free plan - just update user
        await UserService.update_plan(db, current_user, PlanType.FREE)
        return {"message": "Switched to Free plan", "plan": data.plan}

    if not settings.STRIPE_SECRET_KEY:
        # Mock for development
        await UserService.update_plan(db, current_user, PlanType(data.plan.split("_")[0]))
        sub = Subscription(
            user_id=current_user.id,
            plan=data.plan,
            status=SubscriptionStatus.ACTIVE,
            amount=plan_info.price,
            currency=plan_info.currency,
            stripe_subscription_id=f"mock_sub_{current_user.id}",
        )
        db.add(sub)
        await db.commit()
        return {"message": f"Subscribed to {plan_info.name} (mock)", "plan": data.plan}

    # Create Stripe Checkout Session
    try:
        price_id = getattr(settings, f"STRIPE_PRICE_{data.plan.upper()}", None)
        if not price_id:
            raise HTTPException(status_code=400, detail="Stripe price not configured for this plan")

        # Get or create Stripe customer
        if not current_user.stripe_customer_id:
            customer = stripe.Customer.create(
                email=current_user.email,
                name=current_user.full_name,
                metadata={"user_id": current_user.id},
            )
            current_user.stripe_customer_id = customer.id
            await db.commit()

        session = stripe.checkout.Session.create(
            customer=current_user.stripe_customer_id,
            payment_method_types=["card"],
            line_items=[{"price": price_id, "quantity": 1}],
            mode="subscription",
            success_url="http://localhost:3000/dashboard?success=true",
            cancel_url="http://localhost:3000/pricing?canceled=true",
            metadata={"user_id": str(current_user.id), "plan": data.plan},
        )
        return {"checkout_url": session.url, "session_id": session.id}

    except stripe.error.StripeError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/cancel")
async def cancel_subscription(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Cancel the current subscription at period end."""
    result = await db.execute(
        select(Subscription).where(
            Subscription.user_id == current_user.id,
            Subscription.status == SubscriptionStatus.ACTIVE,
        )
    )
    subscription = result.scalar_one_or_none()

    if not subscription:
        raise HTTPException(status_code=404, detail="No active subscription found")

    if subscription.stripe_subscription_id and settings.STRIPE_SECRET_KEY:
        stripe.Subscription.modify(
            subscription.stripe_subscription_id,
            cancel_at_period_end=True,
        )

    subscription.status = SubscriptionStatus.CANCELED
    await db.commit()

    return {"message": "Subscription will be canceled at the end of the current period"}


@router.get("/payments", response_model=list[PaymentResponse])
async def list_payments(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """List payment history."""
    result = await db.execute(
        select(Payment).where(Payment.user_id == current_user.id)
    )
    payments = result.scalars().all()
    return [PaymentResponse.model_validate(p) for p in payments]


@router.post("/webhook")
async def stripe_webhook(
    request: Request,
    stripe_signature: str = Header(None, alias="stripe-signature"),
):
    """Handle Stripe webhook events."""
    if not settings.STRIPE_WEBHOOK_SECRET:
        return {"status": "webhook_disabled"}

    payload = await request.body()

    try:
        event = stripe.Webhook.construct_event(
            payload, stripe_signature, settings.STRIPE_WEBHOOK_SECRET
        )
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid payload")
    except stripe.error.SignatureVerificationError:
        raise HTTPException(status_code=400, detail="Invalid signature")

    # Handle events
    event_type = event["type"]
    data = event["data"]["object"]

    if event_type == "checkout.session.completed":
        # Update subscription status
        pass
    elif event_type == "invoice.payment_succeeded":
        pass
    elif event_type == "customer.subscription.deleted":
        pass

    return {"status": "ok"}
