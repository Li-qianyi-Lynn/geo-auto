import json
import re
from skills.base import SkillBase, SkillContext

SYSTEM = """You are an AI platform optimization specialist. Analyze a website's readiness for the 5 major AI search platforms.

Score each platform 0-100:

1. Google AI Overviews (AIO): Top-10 organic ranking signals, Q-based headings, direct answers, tables, FAQ, stats with citations, publication dates, author bylines
2. ChatGPT Web Search: Wikipedia article, Wikidata, Bing index coverage, Reddit authority, YouTube presence, authoritative backlinks, entity consistency, content depth
3. Perplexity AI: Reddit presence, community forums, freshness (recent content), original research, YouTube content, quotable passages, multi-source validation
4. Google Gemini: Knowledge Panel, Google Business Profile, YouTube (with chapters), Schema.org usage, Google ecosystem, multi-modal content
5. Bing Copilot: Bing WMT + sitemap, IndexNow protocol, LinkedIn page, GitHub presence, meta descriptions, social signals, exact-match keywords

Return a JSON object:
{
  "platforms": {
    "google_aio": {
      "score": <0-100>,
      "key_factors": {"factor_name": <0-10>},
      "top_gaps": ["<gap 1>", "<gap 2>"],
      "priority_actions": ["<action 1>", "<action 2>"]
    },
    "chatgpt": {
      "score": <0-100>,
      "key_factors": {"factor_name": <0-20>},
      "top_gaps": ["<gap 1>", "<gap 2>"],
      "priority_actions": ["<action 1>", "<action 2>"]
    },
    "perplexity": {"score": <0-100>, "key_factors": {}, "top_gaps": [], "priority_actions": []},
    "gemini": {"score": <0-100>, "key_factors": {}, "top_gaps": [], "priority_actions": []},
    "bing_copilot": {"score": <0-100>, "key_factors": {}, "top_gaps": [], "priority_actions": []}
  },
  "overall_score": <0-100>,
  "best_platform": "<platform name>",
  "weakest_platform": "<platform name>",
  "cross_platform_wins": ["<action that helps multiple platforms>"]
}"""


class GeoPlatformOptimizerSkill(SkillBase):
    name = "geo-platform-optimizer"
    description = "Platform optimization for Google AIO, ChatGPT, Perplexity, Gemini, Bing Copilot"
    icon = "🤖"

    async def run(self, ctx: SkillContext) -> dict:
        await ctx.emitter.emit(10, "Fetching page signals...")
        try:
            page_text = await self._fetch_page(ctx.url)
        except Exception as e:
            page_text = f"Could not fetch: {e}"

        await ctx.emitter.emit(35, "Analyzing platform readiness...")
        prompt = f"""Analyze this website's optimization readiness for each major AI search platform.

URL: {ctx.url}

Page content excerpt:
{page_text}

Return only the JSON object, no markdown fences."""

        await ctx.emitter.emit(65, "Scoring across 5 AI platforms...")
        raw = await self._ask_claude(ctx, SYSTEM, prompt, max_tokens=3000)

        await ctx.emitter.emit(90, "Parsing results...")
        try:
            result = json.loads(raw)
        except json.JSONDecodeError:
            match = re.search(r"\{.*\}", raw, re.DOTALL)
            result = json.loads(match.group()) if match else {"error": raw, "overall_score": 0}

        result["skill"] = self.name
        result["url"] = ctx.url
        return result
