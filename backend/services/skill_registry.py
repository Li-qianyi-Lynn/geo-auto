from skills.base import SkillBase
from skills.geo_citability import GeoCitabilitySkill
from skills.geo_technical import GeoTechnicalSkill
from skills.geo_content import GeoContentSkill
from skills.geo_schema import GeoSchemaSkill
from skills.geo_platform_optimizer import GeoPlatformOptimizerSkill
from skills.geo_crawlers import GeoCrawlersSkill
from skills.geo_brand_mentions import GeoBrandMentionsSkill
from skills.geo_llmstxt import GeoLlmstxtSkill
from skills.geo_audit import GeoAuditSkill
from skills.geo_report import GeoReportSkill
from skills.geo_proposal import GeoProposalSkill
from skills.geo_compare import GeoCompareSkill

_registry: dict[str, SkillBase] = {
    skill.name: skill
    for skill in [
        GeoCitabilitySkill(),
        GeoTechnicalSkill(),
        GeoContentSkill(),
        GeoSchemaSkill(),
        GeoPlatformOptimizerSkill(),
        GeoCrawlersSkill(),
        GeoBrandMentionsSkill(),
        GeoLlmstxtSkill(),
        GeoAuditSkill(),
        GeoReportSkill(),
        GeoProposalSkill(),
        GeoCompareSkill(),
    ]
}


def get_skill(name: str) -> SkillBase:
    if name not in _registry:
        raise ValueError(f"Unknown skill: {name!r}. Available: {list(_registry)}")
    return _registry[name]


def list_skills() -> list[dict]:
    return [
        {"name": s.name, "description": s.description, "icon": s.icon}
        for s in _registry.values()
    ]
