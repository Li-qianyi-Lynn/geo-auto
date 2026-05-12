"""ReportLab-based PDF generator for GEO audit reports."""
import io
import math
from datetime import datetime

from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
    HRFlowable, KeepTogether,
)
from reportlab.graphics.shapes import Drawing, String, Path

# Brand colors
BRAND_GREEN = colors.HexColor("#22c55e")
BRAND_DARK = colors.HexColor("#14532d")
GRAY_100 = colors.HexColor("#f0fdf4")
GRAY_700 = colors.HexColor("#374151")
RED = colors.HexColor("#ef4444")
AMBER = colors.HexColor("#f59e0b")

SEV_COLORS = {
    "critical": colors.HexColor("#ef4444"),
    "high": colors.HexColor("#f97316"),
    "medium": colors.HexColor("#f59e0b"),
    "low": colors.HexColor("#6b7280"),
}
SEV_HEX = {
    "critical": "ef4444",
    "high": "f97316",
    "medium": "f59e0b",
    "low": "6b7280",
}


def _score_color(score: int):
    if score >= 71:
        return BRAND_GREEN
    elif score >= 41:
        return AMBER
    return RED


def _draw_gauge(score: int, size: float = 80) -> Drawing:
    """Draw a radial score gauge using ArcPath."""
    import math as _math
    d = Drawing(size, size * 0.65)
    cx, cy = size / 2, size * 0.58
    r = size * 0.38

    def _arc(start_deg: float, end_deg: float, color, sw: int = 6):
        steps = max(2, int(abs(end_deg - start_deg) / 5))
        pts = [
            (cx + r * _math.cos(_math.radians(start_deg + (end_deg - start_deg) * i / steps)),
             cy + r * _math.sin(_math.radians(start_deg + (end_deg - start_deg) * i / steps)))
            for i in range(steps + 1)
        ]
        p = Path(strokeColor=color, strokeWidth=sw, fillColor=None)
        p.moveTo(*pts[0])
        for pt in pts[1:]:
            p.lineTo(*pt)
        return p

    d.add(_arc(180, 0, colors.HexColor("#e5e7eb"), sw=6))
    if score > 0:
        d.add(_arc(180, 180 - (score / 100) * 180, _score_color(score), sw=6))

    d.add(String(cx, cy - 8, str(score), textAnchor="middle",
                 fontSize=18, fillColor=GRAY_700, fontName="Helvetica-Bold"))
    d.add(String(cx, cy - 18, "/100", textAnchor="middle",
                 fontSize=8, fillColor=GRAY_700))
    return d


def generate_pdf(analysis: dict) -> bytes:
    buf = io.BytesIO()
    doc = SimpleDocTemplate(
        buf, pagesize=letter,
        leftMargin=0.75 * inch, rightMargin=0.75 * inch,
        topMargin=0.75 * inch, bottomMargin=0.75 * inch,
    )

    styles = getSampleStyleSheet()
    h1 = ParagraphStyle("h1", parent=styles["Heading1"], textColor=BRAND_DARK, fontSize=20, spaceAfter=6)
    h2 = ParagraphStyle("h2", parent=styles["Heading2"], textColor=BRAND_DARK, fontSize=14, spaceBefore=12, spaceAfter=4)
    body = ParagraphStyle("body", parent=styles["Normal"], fontSize=10, textColor=GRAY_700, leading=14)
    small = ParagraphStyle("small", parent=styles["Normal"], fontSize=8, textColor=GRAY_700)

    result = analysis.get("result") or {}
    url = analysis.get("url", "")
    skill = analysis.get("skill", "")
    created = analysis.get("created_at", "")[:10] if analysis.get("created_at") else datetime.today().strftime("%Y-%m-%d")

    story = []

    # ─── Cover ───────────────────────────────────────────────────────────────
    story.append(Paragraph("GEO Audit Report", h1))
    story.append(Paragraph(f"<b>URL:</b> {url}", body))
    story.append(Paragraph(f"<b>Analysis:</b> {skill}", body))
    story.append(Paragraph(f"<b>Date:</b> {created}", body))
    story.append(HRFlowable(width="100%", thickness=2, color=BRAND_GREEN, spaceAfter=12))

    # ─── Score section ────────────────────────────────────────────────────────
    geo_score = result.get("geo_score") or result.get("overall_score") or 0
    if geo_score:
        story.append(Paragraph("GEO Score", h2))
        gauge = _draw_gauge(geo_score)
        story.append(gauge)
        story.append(Spacer(1, 8))

    # Sub-scores table
    sub_scores = result.get("sub_scores") or {}
    if sub_scores:
        story.append(Paragraph("Category Breakdown", h2))
        table_data = [["Category", "Score", "Weight"]]
        weight_map = {
            "geo-citability": "25%", "geo-brand-mentions": "20%",
            "geo-content": "20%", "geo-technical": "15%",
            "geo-schema": "10%", "geo-platform-optimizer": "10%",
        }
        for cat, score in sub_scores.items():
            label = cat.replace("geo-", "").replace("-", " ").title()
            table_data.append([label, str(score), weight_map.get(cat, "-")])

        t = Table(table_data, colWidths=[3 * inch, 1 * inch, 1 * inch])
        t.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), BRAND_DARK),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [GRAY_100, colors.white]),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#d1d5db")),
            ("FONTSIZE", (0, 0), (-1, -1), 9),
            ("ALIGN", (1, 0), (-1, -1), "CENTER"),
        ]))
        story.append(t)
        story.append(Spacer(1, 12))

    # ─── Findings ─────────────────────────────────────────────────────────────
    all_findings = result.get("all_findings") or result.get("findings") or []
    if all_findings:
        story.append(Paragraph("Key Findings", h2))
        for f in all_findings[:10]:
            sev = f.get("severity", "low")
            hex_color = SEV_HEX.get(sev, "6b7280")
            story.append(Paragraph(
                f'<font color="#{hex_color}"><b>[{sev.upper()}]</b></font> {f.get("issue", "")}',
                body,
            ))
            if f.get("recommendation"):
                story.append(Paragraph(f'→ {f["recommendation"]}', small))
            story.append(Spacer(1, 4))

    # ─── Quick wins ───────────────────────────────────────────────────────────
    quick_wins = result.get("quick_wins") or []
    if quick_wins:
        story.append(Paragraph("Quick Wins", h2))
        for i, win in enumerate(quick_wins[:5], 1):
            story.append(Paragraph(f"{i}. {win}", body))

    # ─── Footer ───────────────────────────────────────────────────────────────
    story.append(Spacer(1, 20))
    story.append(HRFlowable(width="100%", thickness=1, color=GRAY_700))
    story.append(Paragraph("Generated by GEO Dashboard · geo-dashboard.app", small))

    doc.build(story)
    return buf.getvalue()
