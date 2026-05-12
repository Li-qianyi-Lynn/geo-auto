import json
import re
import httpx
from skills.base import SkillBase, SkillContext

SYSTEM = """You are an llms.txt standard specialist. The llms.txt file (at https://domain.com/llms.txt) is the emerging standard for helping AI systems understand website structure.

Analysis mode — Score (0-100):
- Completeness (40%): Major sections present, important pages included, Key Facts section
- Accuracy (35%): Descriptions reflect content, URLs valid, facts verifiable
- Usefulness (25%): AI could understand site from file alone, specific enough, citation-worthy pages highlighted

Return a JSON object:
{
  "overall_score": <0-100>,
  "file_found": <bool>,
  "file_url": "<url>",
  "file_content": "<first 500 chars or empty>",
  "completeness_score": <0-40>,
  "accuracy_score": <0-35>,
  "usefulness_score": <0-25>,
  "sections_found": ["<H2 section name>"],
  "sections_missing": ["<recommended missing section>"],
  "findings": [
    {"severity": "critical|high|medium|low", "issue": "<issue>", "recommendation": "<fix>"}
  ],
  "generated_llmstxt": "<ready-to-deploy llms.txt content>",
  "quick_wins": ["<action 1>", "<action 2>"]
}"""


class GeoLlmstxtSkill(SkillBase):
    name = "geo-llmstxt"
    description = "llms.txt analysis & generation — the AI content standard"
    icon = "📄"

    async def run(self, ctx: SkillContext) -> dict:
        await ctx.emitter.emit(10, "Checking for llms.txt file...")
        llms_data = await self._check_llmstxt(ctx.url)

        await ctx.emitter.emit(40, "Analyzing llms.txt compliance...")
        try:
            page_text = await self._fetch_page(ctx.url)
        except Exception:
            page_text = ""

        prompt = f"""Analyze the llms.txt implementation for this website and generate a recommended file if missing.

URL: {ctx.url}

llms.txt check result:
{json.dumps(llms_data, indent=2)}

Page content (for generation):
{page_text[:3000]}

Return only the JSON object, no markdown fences."""

        await ctx.emitter.emit(65, "Generating llms.txt recommendations...")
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

    async def _check_llmstxt(self, url: str) -> dict:
        from urllib.parse import urlparse
        parsed = urlparse(url)
        base = f"{parsed.scheme}://{parsed.netloc}"
        async with httpx.AsyncClient(timeout=10.0, follow_redirects=True) as client:
            for path in ["/llms.txt", "/llms-full.txt"]:
                try:
                    r = await client.get(f"{base}{path}")
                    if r.status_code == 200:
                        return {"found": True, "url": f"{base}{path}", "content": r.text[:1000]}
                except Exception:
                    pass
        return {"found": False, "url": f"{base}/llms.txt"}
