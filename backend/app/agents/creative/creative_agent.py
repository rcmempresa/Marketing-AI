"""
Creative Agent - Responsible for generating ad copy, images and targeting.
MVP: Uses OpenAI GPT-4 for copy and DALL-E for images.
Future: Integrate Midjourney API, Gemini 3.0, video generation.
"""
import json
import asyncio
import logging
from typing import Optional
from datetime import datetime

import httpx
from openai import AsyncOpenAI

from app.core.config import settings

logger = logging.getLogger(__name__)


class CreativeAgent:
    """
    AI Agent for generating marketing creative assets.

    Capabilities:
    - Product analysis from URL (web scraping)
    - Ad copy generation (headlines, descriptions, CTAs)
    - Image prompt generation
    - Audience targeting suggestions
    - A/B variant generation
    """

    def __init__(self):
        self.client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY) if settings.OPENAI_API_KEY else None
        self.model = "gpt-4o"
        self.image_model = "dall-e-3"

    async def analyze_product(self, url: str) -> dict:
        """Scrape and analyze product page to extract key information."""
        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.get(url, follow_redirects=True)
                # Basic extraction - production would use proper scraper
                content = response.text[:5000]
                return {"url": url, "raw_content": content, "status": "scraped"}
        except Exception as e:
            logger.warning(f"Failed to scrape {url}: {e}")
            return {"url": url, "raw_content": "", "status": "failed"}

    async def generate_copy(
        self,
        product_url: str,
        product_name: Optional[str] = None,
        product_description: Optional[str] = None,
        niche: Optional[str] = None,
        platform: str = "meta",
        objective: str = "conversions",
        language: str = "pt",
    ) -> dict:
        """
        Generate ad copy using GPT-4.
        Returns headlines, descriptions, CTAs, and primary text.
        """
        if self.client is None:
            return self._mock_copy(product_url, platform)

        prompt = f"""
        Você é um especialista em marketing digital e copywriting para anúncios.

        Produto: {product_name or "Produto de e-commerce"}
        URL: {product_url}
        Descrição: {product_description or "Produto online"}
        Nicho: {niche or "e-commerce geral"}
        Plataforma: {platform}
        Objetivo: {objective}
        Idioma: {"Português (PT)" if language == "pt" else language}

        Gere copy otimizado para anúncios pagos. Retorne JSON com:
        {{
            "headlines": ["título 1", "título 2", "título 3", "título 4", "título 5"],
            "descriptions": ["descrição 1", "descrição 2", "descrição 3"],
            "primary_text": "texto principal do anúncio (até 125 chars)",
            "ctas": ["Comprar Agora", "Saiba Mais", "Ver Oferta"],
            "value_propositions": ["prop 1", "prop 2", "prop 3"],
            "hooks": ["hook emocional 1", "hook de urgência", "hook de benefício"],
            "hashtags": ["#hashtag1", "#hashtag2"],
            "ab_variants": {{
                "A": {{"headline": "...", "description": "..."}},
                "B": {{"headline": "...", "description": "..."}}
            }}
        }}

        Foco em: persuasão, benefícios claros, urgência e conversão.
        """

        try:
            response = await self.client.chat.completions.create(
                model=self.model,
                messages=[{"role": "user", "content": prompt}],
                response_format={"type": "json_object"},
                temperature=0.8,
                max_tokens=2000,
            )
            return json.loads(response.choices[0].message.content)
        except Exception as e:
            logger.error(f"Copy generation failed: {e}")
            return self._mock_copy(product_url, platform)

    async def generate_image_prompts(
        self,
        product_name: str,
        niche: str,
        style: str = "professional",
    ) -> list[str]:
        """Generate DALL-E prompts optimized for ad creatives."""
        prompts = [
            f"Professional product photography of {product_name}, clean white background, "
            f"studio lighting, e-commerce style, high quality, {style}",
            f"Lifestyle photo featuring {product_name} in a {niche} context, "
            f"natural lighting, aspirational, social media ready",
            f"Minimalist advertisement creative for {product_name}, bold colors, "
            f"modern design, text space on left, product on right",
        ]
        return prompts

    async def generate_images(
        self,
        product_name: str,
        niche: str = "e-commerce",
        count: int = 3,
    ) -> list[str]:
        """Generate ad images using DALL-E 3."""
        if self.client is None:
            return self._mock_images()

        prompts = await self.generate_image_prompts(product_name, niche)
        image_urls = []

        for prompt in prompts[:count]:
            try:
                response = await self.client.images.generate(
                    model=self.image_model,
                    prompt=prompt,
                    size="1024x1024",
                    quality="hd",
                    n=1,
                )
                image_urls.append(response.data[0].url)
                await asyncio.sleep(1)  # Rate limiting
            except Exception as e:
                logger.error(f"Image generation failed: {e}")
                image_urls.extend(self._mock_images(1))

        return image_urls

    async def generate_audiences(
        self,
        product_url: str,
        niche: str,
        platform: str = "meta",
    ) -> dict:
        """Generate targeting audience suggestions."""
        if self.client is None:
            return self._mock_audiences(niche)

        prompt = f"""
        Produto: {product_url}
        Nicho: {niche}
        Plataforma: {platform}

        Gere sugestões de audiência para anúncios pagos. Retorne JSON:
        {{
            "interests": ["interesse1", "interesse2", "interesse3", "interesse4", "interesse5"],
            "behaviors": ["comportamento1", "comportamento2"],
            "demographics": {{
                "age_min": 25,
                "age_max": 45,
                "genders": ["all"],
                "languages": ["pt_PT", "pt_BR"]
            }},
            "lookalike_sources": ["website_visitors", "purchasers", "email_list"],
            "custom_audiences": ["retargeting_cart_abandoners", "product_viewers"],
            "exclusions": ["recent_purchasers"],
            "estimated_audience_size": "50.000 - 200.000"
        }}
        """

        try:
            response = await self.client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[{"role": "user", "content": prompt}],
                response_format={"type": "json_object"},
                temperature=0.7,
            )
            return json.loads(response.choices[0].message.content)
        except Exception as e:
            logger.error(f"Audience generation failed: {e}")
            return self._mock_audiences(niche)

    def _mock_copy(self, product_url: str, platform: str) -> dict:
        """Mock copy for development/testing."""
        return {
            "headlines": [
                "Transforme Seu Negócio Hoje",
                "Resultados Reais, Garantidos",
                "A Solução Que Você Precisava",
                "Oferta Limitada - Aproveite Já",
                "Junte-se a Milhares de Clientes",
            ],
            "descriptions": [
                "Descubra como nosso produto pode revolucionar sua rotina. Qualidade premium ao melhor preço.",
                "Entrega rápida e satisfação garantida. Mais de 10.000 clientes satisfeitos.",
                "Tecnologia avançada para resultados superiores. Experimente hoje sem risco.",
            ],
            "primary_text": "🚀 Não perca esta oportunidade única! Produto premium com entrega express. Garantia de satisfação ou devolução do dinheiro.",
            "ctas": ["Comprar Agora", "Ver Oferta", "Saiba Mais"],
            "value_propositions": [
                "Entrega em 24h",
                "Garantia 30 dias",
                "Melhor preço do mercado",
            ],
            "hooks": [
                "Cansado de produtos que não funcionam?",
                "Últimas unidades disponíveis!",
                "O segredo que os especialistas não contam",
            ],
            "hashtags": ["#oferta", "#qualidade", "#ecommerce"],
            "ab_variants": {
                "A": {
                    "headline": "Transforme Seu Negócio Hoje",
                    "description": "Descubra a solução definitiva para o seu problema.",
                },
                "B": {
                    "headline": "Oferta Limitada - 50% OFF",
                    "description": "Não perca! Estoque limitado disponível agora.",
                },
            },
            "_mock": True,
            "_source_url": product_url,
        }

    def _mock_images(self, count: int = 3) -> list[str]:
        """Mock image URLs for development."""
        return [
            f"https://placehold.co/1024x1024/4F46E5/white?text=Ad+Creative+{i+1}"
            for i in range(count)
        ]

    def _mock_audiences(self, niche: str) -> dict:
        """Mock audiences for development."""
        return {
            "interests": [
                "Online Shopping",
                "E-commerce",
                niche.title(),
                "Digital Products",
                "Small Business",
            ],
            "behaviors": ["Online Buyers", "Engaged Shoppers"],
            "demographics": {
                "age_min": 25,
                "age_max": 54,
                "genders": ["all"],
                "languages": ["pt_PT"],
            },
            "lookalike_sources": ["website_visitors", "purchasers"],
            "custom_audiences": ["retargeting_cart_abandoners"],
            "exclusions": ["recent_purchasers"],
            "estimated_audience_size": "80.000 - 250.000",
            "_mock": True,
        }


creative_agent = CreativeAgent()
