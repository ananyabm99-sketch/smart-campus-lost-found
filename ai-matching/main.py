
from pathlib import Path
from tempfile import TemporaryDirectory

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from matching import match_reports

app = FastAPI(
    title="Smart Campus AI Matching API",
    description="Compares lost and found item reports using AI.",
    version="1.0.0"
)


@app.get("/")
def home():
    return {
        "message": "Smart Campus AI Matching API is running"
    }


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.post("/match")
async def find_match(
    lost_item_name: str = Form(...),
    lost_category: str = Form(...),
    lost_description: str = Form(...),
    lost_date: str = Form(...),
    lost_time: str = Form(...),
    lost_location: str = Form(...),
    lost_photo: UploadFile = File(...),

    found_item_name: str = Form(...),
    found_category: str = Form(...),
    found_description: str = Form(...),
    found_date: str = Form(...),
    found_time: str = Form(...),
    found_location: str = Form(...),
    found_photo: UploadFile = File(...)
):
    allowed_types = {"image/jpeg", "image/png", "image/webp"}

    if lost_photo.content_type not in allowed_types:
        raise HTTPException(400, "Lost photo must be JPEG, PNG or WEBP")

    if found_photo.content_type not in allowed_types:
        raise HTTPException(400, "Found photo must be JPEG, PNG or WEBP")

    try:
        with TemporaryDirectory() as temp_dir:
            lost_path = Path(temp_dir) / "lost_photo"
            found_path = Path(temp_dir) / "found_photo"

            lost_path.write_bytes(await lost_photo.read())
            found_path.write_bytes(await found_photo.read())

            lost_report = {
                "photo": str(lost_path),
                "item_name": lost_item_name,
                "category": lost_category,
                "description": lost_description,
                "date": lost_date,
                "time": lost_time,
                "location": lost_location
            }

            found_report = {
                "photo": str(found_path),
                "item_name": found_item_name,
                "category": found_category,
                "description": found_description,
                "date": found_date,
                "time": found_time,
                "location": found_location
            }

            result = match_reports(lost_report, found_report)

            return {
                "success": True,
                "message": "AI matching completed",
                "result": result
            }

    except ValueError as error:
        raise HTTPException(400, str(error))

    except Exception:
        raise HTTPException(
            500,
            "An error occurred while comparing the reports"
        )
