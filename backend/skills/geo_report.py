import json
import re
from skills.base import SkillBase, SkillContext

SYSTEM = """You are a GEO consultant writing a professional client report.
Given analysis data, write a comprehensive, client-ready GEO report in markdown format.

The report should include:
1. Executive Summary (1-2 paragraphs, business-impact focused)
2. GEO Readiness Score with breakdown
3. Top 5 Critical Findings with business impact
4. Quick Wins (can be done in <1 week, high impact)
5. 30-Day Action Plan (prioritized by ROI)
6. Platform-specific recommendations

Tone: Professional, confident, action-oriented. Translate technical findings to business outcomes."""


class GeoReportSkill(SkillBase):
    name = "geo-report"
    description = "Client-ready GEO report in markdown"
    icon = "📋"

    async def run(self, ctx: SkillContext) -> dict:
        await ctx.emitter.emit(10, "Running full audit for report data...")

        from services.skill_registry import get_skill
        audit_skill = get_skill("geo-audit")
        audit_result = await audit_skill.run(ctx)

        await ctx.emitter.emit(70, "Writing professional client report...")
        prompt = f"""Write a comprehensive GEO report for this website based on the audit data.

URL: {ctx.url}
Audit Data:
{json.dumps(audit_result, indent=2)[:6000]}

Write the full markdown report. Be specific, actionable, and business-focused."""

        report_md = await self._ask_claude(ctx, SYSTEM, prompt, max_tokens=4096)

        await ctx.emitter.emit(95, "Finalizing report...")
        return {
            "skill": self.name,
            "url": ctx.url,
            "geo_score": audit_result.get("geo_score", 0),
            "report_markdown": report_md,
            "audit_data": audit_result,
        }
