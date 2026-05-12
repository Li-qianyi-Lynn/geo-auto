import json
import re
from skills.base import SkillBase, SkillContext

SYSTEM = """You are a brand authority and AI visibility specialist.
Analyze a brand's online presence across platforms that AI models use for entity recognition and citation decisions.

Score each platform (total 100):
- YouTube (25%): Channel presence, third-party mentions, transcripts indexed
- Reddit (25%): Brand mentions in relevant subreddits, sentiment, recommendations
- Wikipedia (20%): Article existence, Wikidata entry, citations, quality
- LinkedIn (15%): Company page, followers, thought leadership
- Other (15%): Quora, Stack Overflow, GitHub, HN, news mentions, podcasts

Brand Authority Score interpretation:
85-100: Dominant | 70-84: Strong | 50-69: Moderate | 30-49: Weak | 0-29: Minimal

Return a JSON object:
{
  "overall_score": <0-100>,
  "brand_name": "<detected brand name>",
  "platforms": {
    "youtube": {"score": <0-25>, "present": <bool>, "notes": "<finding>"},
    "reddit": {"score": <0-25>, "present": <bool>, "notes": "<finding>"},
    "wikipedia": {"score": <0-20>, "present": <bool>, "notes": "<finding>"},
    "linkedin": {"score": <0-15>, "present": <bool>, "notes": "<finding>"},
    "other": {"score": <0-15>, "present": <bool>, "notes": "<finding>"}
  },
  "entity_recognition_status": "strong|moderate|weak|minimal",
  "findings": [
    {"severity": "critical|high|medium|low", "platform": "<platform>", "issue": "<issue>", "recommendation": "<fix>"}
  ],
  "quick_wins": ["<action 1>", "<action 2>", "<action 3>"]
}"""


class GeoBrandMentionsSkill(SkillBase):
    name = "geo-brand-mentions"
    description = "Brand authority scan — presence across AI-cited platforms"
    icon = "🏆"

    async def run(self, ctx: SkillContext) -> dict:
        await ctx.emitter.emit(10, "Detecting brand name from URL...")
        try:
            page_text = await self._fetch_page(ctx.url)
        except Exception as e:
            page_text = f"Could not fetch: {e}"

        await ctx.emitter.emit(35, "Analyzing brand presence signals...")
        prompt = f"""Analyze the brand authority and platform presence for this website.

URL: {ctx.url}

Page content (for brand name detection):
{page_text[:3000]}

Based on the URL domain and page content, infer the brand name and assess its likely presence
across YouTube, Reddit, Wikipedia, LinkedIn, and other AI-cited platforms.

Return only the JSON object, no markdown fences."""

        await ctx.emitter.emit(65, "Scoring brand authority...")
        raw = await self._ask_claude(ctx, SYSTEM, prompt, max_tokens=2048)

        await ctx.emitter.emit(90, "Parsing results...")
        try:
            result = json.loads(raw)
        except json.JSONDecodeError:
            match = re.search(r"\{.*\}", raw, re.DOTALL)
            result = json.loads(match.group()) if match else {"error": raw, "overall_score": 0}

        result["skill"] = self.name
        result["url"] = ctx.url
        return result
