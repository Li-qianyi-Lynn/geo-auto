import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from email.mime.application import MIMEApplication

from config import settings


def send_report_email(
    to_email: str,
    url: str,
    skill: str,
    score: int | None,
    pdf_bytes: bytes,
):
    """Send a GEO report email with PDF attachment via Gmail SMTP."""
    score_text = f"{score}/100" if score is not None else "N/A"
    if score is None:
        grade, grade_color = "N/A", "#6b7280"
    elif score >= 71:
        grade, grade_color = "Good", "#16a34a"
    elif score >= 41:
        grade, grade_color = "Needs Work", "#d97706"
    else:
        grade, grade_color = "Poor", "#dc2626"

    skill_label = skill.replace("-", " ").title()

    msg = MIMEMultipart()
    msg["From"] = settings.gmail_address
    msg["To"] = to_email
    msg["Subject"] = f"GEO Report — {url}"

    html = f"""<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#f9fafb;font-family:sans-serif">
  <div style="max-width:560px;margin:40px auto;background:#fff;border-radius:12px;overflow:hidden;border:1px solid #e5e7eb">
    <div style="background:#14532d;padding:24px 32px">
      <div style="color:#86efac;font-weight:900;font-size:18px;letter-spacing:-0.5px">GEO Dashboard</div>
    </div>
    <div style="padding:32px">
      <h2 style="margin:0 0 8px;font-size:20px;color:#111827">Scheduled Audit Report</h2>
      <p style="margin:0 0 24px;color:#6b7280;font-size:14px">{url}</p>
      <div style="background:#f0fdf4;border-radius:10px;padding:20px;display:inline-block;margin-bottom:24px">
        <div style="font-size:40px;font-weight:900;color:{grade_color};line-height:1">{score_text}</div>
        <div style="font-size:13px;color:#6b7280;margin-top:4px">{grade} &nbsp;·&nbsp; {skill_label}</div>
      </div>
      <p style="color:#6b7280;font-size:14px;margin:0">The full report is attached as a PDF.</p>
    </div>
    <div style="padding:16px 32px;border-top:1px solid #f3f4f6">
      <p style="margin:0;font-size:12px;color:#9ca3af">Powered by GEO Dashboard &nbsp;·&nbsp; Automated report</p>
    </div>
  </div>
</body>
</html>"""

    msg.attach(MIMEText(html, "html"))

    domain = url.replace("https://", "").replace("http://", "").split("/")[0]
    pdf_part = MIMEApplication(pdf_bytes, _subtype="pdf")
    pdf_part.add_header("Content-Disposition", "attachment", filename=f"geo-report-{domain}.pdf")
    msg.attach(pdf_part)

    with smtplib.SMTP_SSL("smtp.gmail.com", 465) as smtp:
        smtp.login(settings.gmail_address, settings.gmail_app_password)
        smtp.send_message(msg)
