import json
import httpx
import re
from skills.base import SkillBase, SkillContext

SYSTEM = """You are a Schema.org structured data expert specializing in AI discoverability.
Analyze the structured data implementation of a website and provide validation + generation recommendations.

Score (0-100):
- Organization/Person schema complete (15 pts)
- sameAs links to authority platforms (15 pts)
- Article + Author schema (10 pts)
- Business-specific schema (10 pts)
- WebSite + SearchAction (5 pts)
- BreadcrumbList (5 pts)
- JSON-LD format (not Microdata) (5 pts)
- Server-rendered (not JS-injected) (10 pts)
- speakable property (5 pts)
- Valid JSON + correct types (10 pts)
- knowsAbout property (5 pts)
- No deprecated schemas (5 pts)

Return your response in TWO parts separated by the exact delimiter ---SCHEMA---

PART 1 — a JSON object (no markdown fences):
{
  "overall_score": <0-100>,
  "schemas_found": ["<SchemaType>"],
  "schemas_missing": ["<SchemaType>"],
  "validation_issues": [
    {"schema": "<type>", "severity": "critical|high|medium|low", "issue": "<issue>"}
  ],
  "sameas_platforms": {
    "wikipedia": false,
    "wikidata": false,
    "linkedin": false,
    "youtube": false,
    "twitter": false,
    "crunchbase": false,
    "github": false
  },
  "findings": [
    {"severity": "critical|high|medium|low", "issue": "<issue>", "recommendation": "<fix>"}
  ],
  "quick_wins": ["<fix 1>", "<fix 2>"]
}
---SCHEMA---
PART 2 — the recommended JSON-LD script tag (raw text, no markdown fences)"""


class GeoSchemaSkill(SkillBase):
    name = "geo-schema"
    description = "Schema.org structured data audit + JSON-LD generation"
    icon = "🏷️"

    async def run(self, ctx: SkillContext) -> dict:
        await ctx.emitter.emit(10, "Fetching page and extracting schema markup...")
        schema_data = await self._extract_schemas(ctx.url)

        await ctx.emitter.emit(40, "Validating structured data...")
        prompt = f"""Analyze the Schema.org structured data implementation for this website.

URL: {ctx.url}

Extracted schema data:
{json.dumps(schema_data, indent=2)}

Return only the JSON object, no markdown fences."""

        await ctx.emitter.emit(65, "Generating recommendations...")
        raw = await self._ask_claude(ctx, SYSTEM, prompt, max_tokens=4096)

        await ctx.emitter.emit(90, "Parsing results...")
        # Split on delimiter so JSON-LD block doesn't corrupt the JSON parse
        parts = raw.split("---SCHEMA---", 1)
        json_part = parts[0].strip()
        schema_part = parts[1].strip() if len(parts) > 1 else ""

        try:
            result = json.loads(json_part)
        except json.JSONDecodeError:
            match = re.search(r"\{.*\}", json_part, re.DOTALL)
            result = json.loads(match.group()) if match else {"error": json_part[:500], "overall_score": 0}

        result["generated_schema"] = schema_part

        result["skill"] = self.name
        result["url"] = ctx.url
        return result

    async def _extract_schemas(self, url: str) -> dict:
        async with httpx.AsyncClient(timeout=10.0, follow_redirects=True) as client:
            try:
                r = await client.get(url)
                html = r.text
            except Exception as e:
                return {"error": str(e)}

        schemas = []
        for match in re.finditer(
            r'<script[^>]*type=["\']application/ld\+json["\'][^>]*>(.*?)</script>',
            html, re.DOTALL | re.IGNORECASE
        ):
            try:
                schemas.append(json.loads(match.group(1).strip()))
            except Exception:
                schemas.append({"raw": match.group(1)[:500]})

        return {
            "json_ld_blocks": schemas,
            "has_microdata": 'itemtype="http://schema.org' in html or "itemtype='http://schema.org" in html,
            "has_opengraph": 'property="og:' in html,
            "has_twitter_card": 'name="twitter:card"' in html,
        }
