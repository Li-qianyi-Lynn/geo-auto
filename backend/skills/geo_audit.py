import asyncio
from skills.base import SkillBase, SkillContext

# GEO Score weights
WEIGHTS = {
    "geo-citability": 0.25,
    "geo-brand-mentions": 0.20,
    "geo-content": 0.20,
    "geo-technical": 0.15,
    "geo-schema": 0.10,
    "geo-platform-optimizer": 0.10,
}

SUB_SKILLS = [
    ("geo-citability", 20, "Citability"),
    ("geo-technical", 40, "Technical SEO"),
    ("geo-content", 60, "Content E-E-A-T"),
    ("geo-schema", 75, "Structured Data"),
    ("geo-platform-optimizer", 90, "Platform Optimization"),
    ("geo-brand-mentions", 95, "Brand Authority"),
]


class GeoAuditSkill(SkillBase):
    name = "geo-audit"
    description = "Full GEO audit — all 6 dimensions analyzed in parallel"
    icon = "🔭"

    async def run(self, ctx: SkillContext) -> dict:
        from services.skill_registry import get_skill

        await ctx.emitter.emit(5, "Starting full GEO audit — running 6 analyses in parallel...")

        # Create child contexts without the emitter (each sub-skill emits individually)
        # But we still want sub-skill progress, so we pass the parent emitter
        sub_results = {}
        errors = {}

        async def run_sub(skill_name: str, target_pct: int, label: str):
            try:
                skill = get_skill(skill_name)
                result = await skill.run(ctx)
                sub_results[skill_name] = result
                score = result.get("overall_score", 0)
                await ctx.emitter.sub_result(skill_name, target_pct, score)
            except Exception as e:
                errors[skill_name] = str(e)
                sub_results[skill_name] = {"error": str(e), "overall_score": 0}
                await ctx.emitter.emit(target_pct, f"Warning: {label} failed — {e}")

        tasks = [run_sub(name, pct, label) for name, pct, label in SUB_SKILLS]
        await asyncio.gather(*tasks)

        await ctx.emitter.emit(97, "Calculating composite GEO score...")

        geo_score = sum(
            sub_results.get(skill, {}).get("overall_score", 0) * weight
            for skill, weight in WEIGHTS.items()
        )
        geo_score = round(geo_score)

        grade = (
            "Excellent" if geo_score >= 90 else
            "Good" if geo_score >= 70 else
            "Needs Work" if geo_score >= 50 else
            "Poor" if geo_score >= 30 else
            "Critical"
        )

        # Collect all findings across skills
        all_findings = []
        for skill_name, result in sub_results.items():
            for f in result.get("findings", []):
                f["source_skill"] = skill_name
                all_findings.append(f)

        # Sort by severity
        sev_order = {"critical": 0, "high": 1, "medium": 2, "low": 3}
        all_findings.sort(key=lambda f: sev_order.get(f.get("severity", "low"), 3))

        return {
            "skill": self.name,
            "url": ctx.url,
            "geo_score": geo_score,
            "grade": grade,
            "score_formula": {k: round(v * 100) for k, v in WEIGHTS.items()},
            "sub_scores": {
                name: sub_results.get(name, {}).get("overall_score", 0)
                for name in WEIGHTS
            },
            "sub_results": sub_results,
            "all_findings": all_findings[:20],  # top 20
            "errors": errors,
        }
