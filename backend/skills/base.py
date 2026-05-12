from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from typing import Any, Optional, TYPE_CHECKING

if TYPE_CHECKING:
    import anthropic
    from services.analysis_runner import ProgressEmitter


@dataclass
class SkillContext:
    url: str
    api_keys: dict[str, str]
    emitter: "ProgressEmitter"
    anthropic_client: Optional["anthropic.AsyncAnthropic"]
    options: dict[str, Any] = field(default_factory=dict)


class SkillBase(ABC):
    name: str
    description: str
    icon: str = "🔍"

    @abstractmethod
    async def run(self, ctx: SkillContext) -> dict:
        """Execute the skill and return structured results."""
        ...

    async def _ask_claude(
        self,
        ctx: SkillContext,
        system: str,
        prompt: str,
        max_tokens: int = 4096,
    ) -> str:
        """Call Claude with the user's API key."""
        if not ctx.anthropic_client:
            raise RuntimeError("No Anthropic API key configured. Add it in Settings.")
        message = await ctx.anthropic_client.messages.create(
            model="claude-sonnet-4-6",
            max_tokens=max_tokens,
            system=system,
            messages=[{"role": "user", "content": prompt}],
        )
        return message.content[0].text

    async def _fetch_page(self, url: str) -> str:
        """Fetch page HTML for analysis."""
        import httpx
        from bs4 import BeautifulSoup

        headers = {
            "User-Agent": "GEODashboard/1.0 (+https://geo-dashboard.app)"
        }
        async with httpx.AsyncClient(timeout=15.0, follow_redirects=True) as client:
            r = await client.get(url, headers=headers)
            r.raise_for_status()
            soup = BeautifulSoup(r.text, "html.parser")
            # Strip scripts/styles for cleaner text
            for tag in soup(["script", "style", "noscript"]):
                tag.decompose()
            return soup.get_text(separator="\n", strip=True)[:8000]
