import json
from skills.base import SkillBase, SkillContext

SYSTEM = """You are a GEO (Generative Engine Optimization) expert specializing in AI citability analysis.
Analyze web page content and score how likely AI systems (ChatGPT, Claude, Perplexity, Gemini) are to cite or quote passages from the page.

Scoring dimensions (each 0-100):
1. Answer Block Quality (30% weight) – Quotable, extractable passages that directly answer questions
2. Passage Self-Containment (25% weight) – Passages that make sense standalone without surrounding context
3. Structural Readability (20% weight) – H1-H3 hierarchy, lists, tables that AI can parse
4. Statistical Density (15% weight) – Specific facts, data points, citations with sources
5. Uniqueness & Original Data (10% weight) – First-party research, proprietary data, unique insights

Return a JSON object with this exact structure:
{
  "overall_score": <0-100>,
  "dimensions": {
    "answer_block_quality": {"score": <0-100>, "notes": "<brief finding>"},
    "passage_self_containment": {"score": <0-100>, "notes": "<brief finding>"},
    "structural_readability": {"score": <0-100>, "notes": "<brief finding>"},
    "statistical_density": {"score": <0-100>, "notes": "<brief finding>"},
    "uniqueness_original_data": {"score": <0-100>, "notes": "<brief finding>"}
  },
  "top_citable_passages": ["<passage 1>", "<passage 2>", "<passage 3>"],
  "findings": [
    {"severity": "critical|high|medium|low", "issue": "<issue>", "recommendation": "<fix>"}
  ],
  "quick_wins": ["<actionable improvement 1>", "<actionable improvement 2>"]
}"""


class GeoCitabilitySkill(SkillBase):
    name = "geo-citability"
    description = "AI Citability Score — how likely AI systems are to cite this page"
    icon = "🎯"

    async def run(self, ctx: SkillContext) -> dict:
        await ctx.emitter.emit(10, "Fetching page content...")
        try:
            page_text = await self._fetch_page(ctx.url)
        except Exception as e:
            page_text = f"Could not fetch page: {e}"

        await ctx.emitter.emit(30, "Analyzing citability signals...")
        prompt = f"""Analyze the AI citability of this web page.

URL: {ctx.url}

Page content (first 8000 chars):
{page_text}

Return only the JSON object, no markdown fences."""

        await ctx.emitter.emit(60, "Scoring with Claude...")
        raw = await self._ask_claude(ctx, SYSTEM, prompt, max_tokens=2048)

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
