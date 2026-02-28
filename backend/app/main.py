from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from contextlib import asynccontextmanager
import logging

from app.core.config import settings
from app.api.v1.router import api_router
from app.db.session import async_engine
from app.db.base import Base

logging.basicConfig(
    level=logging.DEBUG if settings.DEBUG else logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown events."""
    logger.info("Starting Marketing AI SaaS API...")

    # Auto-create tables in development
    if settings.DEBUG:
        async with async_engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
        logger.info("Database tables created (debug mode)")

    yield

    logger.info("Shutting down Marketing AI SaaS API...")
    await async_engine.dispose()


app = FastAPI(
    title="Marketing AI SaaS API",
    description="""
    ## Marketing AI SaaS Platform

    Plataforma de marketing autónomo com IA para PMEs e agências.

    ### Funcionalidades
    - **Geração Automática de Campanhas**: URL do produto → campanha completa em minutos
    - **Creative AI**: Copy, imagens e audiências gerados por IA
    - **Multi-Plataforma**: Meta Ads, Google Ads, TikTok Ads
    - **Analytics em Tempo Real**: Métricas e otimizações automáticas
    - **Gestão de Subscrições**: Planos Free, Pro, Growth e White-Label

    ### Autenticação
    Use `Bearer <token>` obtido via `/api/v1/auth/login`
    """,
    version="1.0.0-MVP",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routes
app.include_router(api_router)


@app.get("/", tags=["Health"])
async def root():
    return {
        "name": "Marketing AI SaaS API",
        "version": "1.0.0-MVP",
        "status": "running",
        "docs": "/docs",
    }


@app.get("/health", tags=["Health"])
async def health_check():
    return {"status": "healthy", "service": "marketing-ai-api"}
