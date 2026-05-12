import json
from skills.base import SkillBase, SkillContext

SYSTEM = """You are a GEO agency sales consultant. Generate a professional client proposal based on audit data.

Recommend service tier based on GEO score:
- 0-40 → Premium (€9,500/month) — critical issues need intensive work
- 41-60 → Standard (€5,000/month) — structured monthly optimization ⭐ Most common
- 61-75 → Basic (€2,500/month) — maintenance + targeted improvements

The proposal should include:
1. Executive Summary with opportunity framing
2. Audit findings with business pain points (not technical jargon)
3. Recommended service package with justification
4. 3 Service Package options (Basic/Standard/Premium)
5. 6-month ROI projection
6. Engagement timeline (Month 1-6)
7. Investment summary

Return markdown format, professional tone."""


class GeoProposalSkill(SkillBase):
    name = "geo-proposal"
    description = "Auto-generate client GEO service proposal"
    icon = "💼"

    async def run(self, ctx: SkillContext) -> dict:
        await ctx.emitter.emit(10, "Running audit for proposal data...")
        from services.skill_registry import get_skill
        audit_skill = get_skill("geo-audit")
        audit_result = await audit_skill.run(ctx)

        geo_score = audit_result.get("geo_score", 50)
        tier = "Premium" if geo_score <= 40 else "Standard" if geo_score <= 60 else "Basic"

        await ctx.emitter.emit(70, f"Generating {tier} service proposal...")
        prompt = f"""Generate a professional GEO service proposal for this website.

URL: {ctx.url}
GEO Score: {geo_score}/100
Recommended Tier: {tier}

Audit Summary:
{json.dumps(audit_result.get('sub_scores', {}), indent=2)}

Top Findings:
{json.dumps(audit_result.get('all_findings', [])[:5], indent=2)}

Write the full proposal in markdown."""

        proposal_md = await self._ask_claude(ctx, SYSTEM, prompt, max_tokens=4096)

        await ctx.emitter.emit(95, "Finalizing proposal...")
        return {
            "skill": self.name,
            "url": ctx.url,
            "geo_score": geo_score,
            "recommended_tier": tier,
            "proposal_markdown": proposal_md,
        }
