import json
from skills.base import SkillBase, SkillContext

SYSTEM = """You are a content quality and E-E-A-T (Experience, Expertise, Authoritativeness, Trustworthiness) specialist.
Analyze web content for AI visibility and search engine quality signals.

Score each E-E-A-T dimension (0-100 each):
- Experience (25%): First-hand knowledge, case studies, original research, personal examples
- Expertise (25%): Credentials, technical depth, methodology, author qualifications
- Authoritativeness (25%): Citations from authoritative sources, media mentions, industry recognition
- Trustworthiness (25%): Contact info, privacy policy, accuracy, source citations, transparency

Additional metrics:
- Content depth score (0-100)
- Readability score (0-100, target Flesch 60-70)
- Topical authority modifier: +10 to -5

Return a JSON object:
{
  "overall_score": <0-100>,
  "eeat": {
    "experience": {"score": <0-100>, "signals_found": ["<signal>"], "missing": ["<missing signal>"]},
    "expertise": {"score": <0-100>, "signals_found": ["<signal>"], "missing": ["<missing signal>"]},
    "authoritativeness": {"score": <0-100>, "signals_found": ["<signal>"], "missing": ["<missing signal>"]},
    "trustworthiness": {"score": <0-100>, "signals_found": ["<signal>"], "missing": ["<missing signal>"]}
  },
  "content_metrics": {
    "depth_score": <0-100>,
    "readability_score": <0-100>,
    "estimated_word_count": <number>,
    "has_author_byline": <bool>,
    "has_publication_date": <bool>,
    "has_citations": <bool>
  },
  "topical_authority_modifier": <-5 to +10>,
  "findings": [
    {"severity": "critical|high|medium|low", "dimension": "<eeat dim>", "issue": "<issue>", "recommendation": "<fix>"}
  ],
  "quick_wins": ["<actionable improvement 1>", "<actionable improvement 2>", "<actionable improvement 3>"]
}"""


class GeoContentSkill(SkillBase):
    name = "geo-content"
    description = "E-E-A-T content quality assessment — Experience, Expertise, Authority, Trust"
    icon = "📝"

    async def run(self, ctx: SkillContext) -> dict:
        await ctx.emitter.emit(10, "Fetching page content...")
        try:
            page_text = await self._fetch_page(ctx.url)
        except Exception as e:
            page_text = f"Could not fetch page: {e}"

        await ctx.emitter.emit(35, "Evaluating E-E-A-T signals...")
        prompt = f"""Analyze the E-E-A-T quality and content depth of this web page.

URL: {ctx.url}

Page content:
{page_text}

Return only the JSON object, no markdown fences."""

        await ctx.emitter.emit(65, "Scoring content quality...")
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
