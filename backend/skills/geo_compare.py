import json
from skills.base import SkillBase, SkillContext

SYSTEM = """You are a GEO progress reporting specialist. Compare two audit snapshots and produce a monthly delta report.
Show improvements, declines, completed actions, and next-month priorities.

Focus on business impact: AI citation increase %, traffic improvement %, revenue value.
Tone: celebratory for wins, constructive for gaps."""


class GeoCompareSkill(SkillBase):
    name = "geo-compare"
    description = "Monthly progress report — compare baseline vs current audit"
    icon = "📊"

    async def run(self, ctx: SkillContext) -> dict:
        await ctx.emitter.emit(10, "Running current audit...")
        from services.skill_registry import get_skill
        audit_skill = get_skill("geo-audit")
        current = await audit_skill.run(ctx)

        baseline_id = ctx.options.get("baseline_analysis_id")
        baseline = ctx.options.get("baseline_data", {})

        if not baseline and not baseline_id:
            return {
                "skill": self.name,
                "url": ctx.url,
                "message": "No baseline provided. Run a first audit to establish a baseline, then use geo-compare.",
                "current_score": current.get("geo_score", 0),
                "current_data": current,
            }

        await ctx.emitter.emit(75, "Generating delta report...")
        prompt = f"""Generate a monthly GEO progress report comparing baseline vs current audit.

URL: {ctx.url}

Baseline GEO Score: {baseline.get('geo_score', 'unknown')}
Current GEO Score: {current.get('geo_score', 0)}

Baseline Sub-scores: {json.dumps(baseline.get('sub_scores', {}), indent=2)}
Current Sub-scores: {json.dumps(current.get('sub_scores', {}), indent=2)}

Write a complete delta report in markdown with score tables, wins, and next-month actions."""

        report_md = await self._ask_claude(ctx, SYSTEM, prompt, max_tokens=3000)

        await ctx.emitter.emit(95, "Finalizing comparison report...")
        return {
            "skill": self.name,
            "url": ctx.url,
            "baseline_score": baseline.get("geo_score", 0),
            "current_score": current.get("geo_score", 0),
            "delta": current.get("geo_score", 0) - baseline.get("geo_score", 0),
            "report_markdown": report_md,
            "current_data": current,
        }
