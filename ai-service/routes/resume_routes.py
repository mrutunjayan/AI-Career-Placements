
from fastapi import APIRouter, HTTPException, Request
from services.resume_analyzer import analyze_resume
from utils.pdf_extractor import extract_pdf_text

router = APIRouter(
    prefix="/api/resume",
    tags=["Resume Analysis"]
)


@router.post("/analyze")
async def resume_analysis(request: Request):
    try:
        content_type = request.headers.get(
            "content-type", ""
        )

        if "multipart/form-data" in content_type:
            form = await request.form()
            file = form.get("file")
            target_role = form.get(
                "target_role",
                "Full Stack Developer"
            )

            if not file:
                raise HTTPException(
                    status_code=400,
                    detail="Resume PDF file is required"
                )

            if not file.filename.lower().endswith(".pdf"):
                raise HTTPException(
                    status_code=400,
                    detail="Only PDF files are supported"
                )

            pdf_bytes = await file.read()
            resume_text = extract_pdf_text(pdf_bytes)

        else:
            data = await request.json()

            resume_text = data.get(
                "resumeText",
                data.get("resume_text", "")
            )

            target_role = data.get(
                "targetRole",
                data.get("target_role", "Full Stack Developer")
            )

        result = analyze_resume(
            resume_text,
            target_role
        )

        return {
            "success": True,
            "analysis": result
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )
