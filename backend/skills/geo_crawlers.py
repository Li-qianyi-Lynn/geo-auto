import json
import httpx
import re
from skills.base import SkillBase, SkillContext

AI_CRAWLERS = {
    "tier1": ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "PerplexityBot"],
    "tier2": ["Google-Extended", "Applebot-Extended", "Amazonbot", "FacebookBot", "cohere-ai"],
    "tier3": ["CCBot", "anthropic-ai", "Bytespider", "Diffbot"],
}


class GeoCrawlersSkill(SkillBase):
    name = "geo-crawlers"
    description = "AI crawler access check — robots.txt analysis for 14 AI crawlers"
    icon = "🕷️"

    async def run(self, ctx: SkillContext) -> dict:
        await ctx.emitter.emit(10, "Fetching robots.txt...")
        robots = await self._fetch_robots(ctx.url)

        await ctx.emitter.emit(40, "Analyzing crawler access rules...")
        access_map = self._parse_crawler_access(robots)

        await ctx.emitter.emit(70, "Calculating AI visibility score...")
        score = self._compute_score(access_map)

        await ctx.emitter.emit(90, "Generating recommendations...")
        findings = self._generate_findings(access_map)

        return {
            "skill": self.name,
            "url": ctx.url,
            "overall_score": score,
            "robots_txt_found": bool(robots),
            "crawler_access": access_map,
            "findings": findings,
            "quick_wins": self._quick_wins(access_map),
        }

    async def _fetch_robots(self, url: str) -> str:
        from urllib.parse import urlparse
        parsed = urlparse(url)
        base = f"{parsed.scheme}://{parsed.netloc}"
        async with httpx.AsyncClient(timeout=10.0) as client:
            try:
                r = await client.get(f"{base}/robots.txt")
                return r.text if r.status_code == 200 else ""
            except Exception:
                return ""

    def _parse_crawler_access(self, robots: str) -> dict:
        """Parse robots.txt and determine access for each AI crawler."""
        access = {}
        if not robots:
            for tier in AI_CRAWLERS.values():
                for bot in tier:
                    access[bot] = "unknown"
            return access

        lines = [l.strip() for l in robots.splitlines()]
        current_agents = []
        disallow_all_agents = set()
        disallow_specific = {}
        allow_specific = {}

        for line in lines:
            if line.lower().startswith("user-agent:"):
                agent = line.split(":", 1)[1].strip()
                current_agents = [agent]
            elif line.lower().startswith("disallow:"):
                path = line.split(":", 1)[1].strip()
                for agent in current_agents:
                    if path == "/":
                        disallow_all_agents.add(agent.lower())
                    if agent not in disallow_specific:
                        disallow_specific[agent] = []
                    disallow_specific[agent].append(path)
            elif line.lower().startswith("allow:"):
                path = line.split(":", 1)[1].strip()
                for agent in current_agents:
                    if agent not in allow_specific:
                        allow_specific[agent] = []
                    allow_specific[agent].append(path)

        all_crawlers = [b for t in AI_CRAWLERS.values() for b in t]
        for bot in all_crawlers:
            bot_lower = bot.lower()
            if bot_lower in disallow_all_agents or "*" in disallow_all_agents:
                # Check if there's a specific allow for this bot
                if bot in allow_specific or bot_lower in [k.lower() for k in allow_specific]:
                    access[bot] = "allowed"
                else:
                    access[bot] = "blocked"
            else:
                access[bot] = "allowed"

        return access

    def _compute_score(self, access_map: dict) -> int:
        tier1 = AI_CRAWLERS["tier1"]
        tier2 = AI_CRAWLERS["tier2"]
        tier3 = AI_CRAWLERS["tier3"]

        t1_allowed = sum(1 for b in tier1 if access_map.get(b) == "allowed") / len(tier1)
        t2_allowed = sum(1 for b in tier2 if access_map.get(b) == "allowed") / len(tier2)
        t3_allowed = sum(1 for b in tier3 if access_map.get(b) == "allowed") / len(tier3)

        return int(t1_allowed * 50 + t2_allowed * 30 + t3_allowed * 20)

    def _generate_findings(self, access_map: dict) -> list:
        findings = []
        tier1 = AI_CRAWLERS["tier1"]
        blocked_t1 = [b for b in tier1 if access_map.get(b) == "blocked"]
        if blocked_t1:
            findings.append({
                "severity": "critical",
                "issue": f"Critical AI crawlers blocked: {', '.join(blocked_t1)}",
                "recommendation": f"Remove Disallow rules for {', '.join(blocked_t1)} in robots.txt",
            })
        return findings

    def _quick_wins(self, access_map: dict) -> list:
        wins = []
        if any(v == "unknown" for v in access_map.values()):
            wins.append("Add explicit Allow rules for major AI crawlers in robots.txt")
        blocked = [b for b, v in access_map.items() if v == "blocked"]
        if blocked:
            wins.append(f"Unblock these AI crawlers: {', '.join(blocked[:3])}")
        return wins
