from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import Optional
import io

from dependencies import get_current_user
from services.supabase_client import get_supabase
from services.pdf_generator import generate_pdf

router = APIRouter()


class PdfReportRequest(BaseModel):
    analysis_id: str


@router.post("/pdf")
async def create_pdf_report(body: PdfReportRequest, user: dict = Depends(get_current_user)):
    sb = get_supabase()
    rows = (
        sb.table("analyses")
        .select("*")
        .eq("id", body.analysis_id)
        .eq("user_id", user["sub"])
        .execute()
    )
    if not rows.data:
        raise HTTPException(status_code=404, detail="Analysis not found")

    analysis = rows.data[0]
    if analysis["status"] != "completed":
        raise HTTPException(status_code=400, detail="Analysis not completed yet")

    try:
        pdf_bytes = generate_pdf(analysis)
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"PDF generation failed: {e}")

    domain = analysis["url"].replace("https://", "").replace("http://", "").split("/")[0]
    filename = f"geo-report-{domain}.pdf"

    return StreamingResponse(
        io.BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
