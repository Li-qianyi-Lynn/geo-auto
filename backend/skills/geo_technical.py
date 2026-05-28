import json
import httpx
from skills.base import SkillBase, SkillContext

SYSTEM = """You are a technical SEO and GEO expert. Analyze the technical health of a website for AI crawler access and SEO.

Score these 8 categories (total 100 points):
1. Crawlability (15 pts): robots.txt, AI crawler access (GPTBot, ClaudeBot, PerplexityBot, Google-Extended), sitemaps
2. Indexability (12 pts): canonical tags, duplicate content, noindex directives
3. Security (10 pts): HTTPS, security headers (HSTS, CSP, X-Frame-Options)
4. URL Structure (8 pts): clean URLs, redirect chains, parameter handling
5. Mobile Optimization (10 pts): viewport tag, responsive design
6. Core Web Vitals (15 pts): LCP < 2.5s, INP < 200ms, CLS < 0.1 (estimate from page structure)
7. Server-Side Rendering (15 pts): CRITICAL — AI crawlers don't execute JavaScript
8. Page Speed & Server (15 pts): TTFB, image optimization, caching headers

Return a JSON object:
{
  "overall_score": <0-100>,
  "categories": {
    "crawlability": {"score": <0-15>, "max": 15, "notes": "<finding>"},
    "indexability": {"score": <0-12>, "max": 12, "notes": "<finding>"},
    "security": {"score": <0-10>, "max": 10, "notes": "<finding>"},
    "url_structure": {"score": <0-8>, "max": 8, "notes": "<finding>"},
    "mobile_optimization": {"score": <0-10>, "max": 10, "notes": "<finding>"},
    "core_web_vitals": {"score": <0-15>, "max": 15, "notes": "<finding>"},
    "server_side_rendering": {"score": <0-15>, "max": 15, "notes": "<finding>"},
    "page_speed": {"score": <0-15>, "max": 15, "notes": "<finding>"}
  },
  "ai_crawler_access": {
    "GPTBot": "allowed|blocked|unknown",
    "ClaudeBot": "allowed|blocked|unknown",
    "PerplexityBot": "allowed|blocked|unknown",
    "Google-Extended": "allowed|blocked|unknown",
    "Googlebot": "allowed|blocked|unknown"
  },
  "findings": [
    {"severity": "critical|high|medium|low", "category": "<category>", "issue": "<issue>", "recommendation": "<fix>"}
  ],
  "quick_wins": ["<fix 1>", "<fix 2>"]
}"""


class GeoTechnicalSkill(SkillBase):
    name = "geo-technical"
    description = "Technical SEO audit — crawlability, Core Web Vitals, SSR, AI crawler access"
    icon = "⚙️"

    async def run(self, ctx: SkillContext) -> dict:
        await ctx.emitter.emit(10, "Fetching page headers and robots.txt...")

        tech_data = await self._gather_tech_data(ctx.url)

        await ctx.emitter.emit(40, "Analyzing technical signals...")
        prompt = f"""Perform a technical SEO and GEO audit for this website.

URL: {ctx.url}

Technical data collected:
{json.dumps(tech_data, indent=2)}

Return only the JSON object, no markdown fences."""

        await ctx.emitter.emit(65, "Scoring technical health...")
        raw = await self._ask_claude(ctx, SYSTEM, prompt, max_tokens=4096)

        await ctx.emitter.emit(90, "Parsing results...")
        try:
            result = json.loads(raw)
        except json.JSONDecodeError:
            import re
            match = re.search(r"\{.*\}", raw, re.DOTALL)
            result = json.loads(match.group()) if match else {"error": raw, "overall_score": 0}

        result["skill"] = self.name
        result["url"] = ctx.url
        return result

    async def _gather_tech_data(self, url: str) -> dict:
        """Collect HTTP headers, robots.txt, and basic page info — all in parallel."""
        from urllib.parse import urlparse

        parsed = urlparse(url)
        base = f"{parsed.scheme}://{parsed.netloc}"
        data: dict = {"url": url}

        HEADER_KEYS = {
            "content-type", "x-frame-options", "strict-transport-security",
            "content-security-policy", "x-content-type-options",
            "cache-control", "server", "x-powered-by",
        }

        async with httpx.AsyncClient(timeout=8.0, follow_redirects=True) as client:

            async def fetch_headers():
                try:
                    r = await client.head(url)
                    data["status_code"] = r.status_code
                    data["headers"] = {k: v for k, v in r.headers.items() if k.lower() in HEADER_KEYS}
                    data["final_url"] = str(r.url)
                    data["is_https"] = str(r.url).startswith("https://")
                except Exception as e:
                    data["fetch_error"] = str(e)

            async def fetch_robots():
                try:
                    r = await client.get(f"{base}/robots.txt")
                    data["robots_txt"] = r.text[:1500] if r.status_code == 200 else "not found"
                except Exception:
                    data["robots_txt"] = "error fetching"

            async def fetch_sitemap():
                try:
                    r = await client.head(f"{base}/sitemap.xml")
                    data["sitemap"] = "found" if r.status_code == 200 else "not found"
                except Exception:
                    data["sitemap"] = "unknown"

            async def fetch_html():
                try:
                    r = await client.get(url)
                    html = r.text[:1000]
                    data["has_viewport"] = 'name="viewport"' in html.lower()
                    data["has_canonical"] = 'rel="canonical"' in html.lower()
                    data["has_schema"] = 'application/ld+json' in html.lower()
                    data["html_snippet"] = html
                except Exception:
                    pass

            import asyncio
            await asyncio.gather(fetch_headers(), fetch_robots(), fetch_sitemap(), fetch_html())

        return data
