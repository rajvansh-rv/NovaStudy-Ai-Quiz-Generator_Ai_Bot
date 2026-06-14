from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel
from ai_engine import generate_study_material, analyze_weak_topics
from typing import Any
import PyPDF2
import os

app = FastAPI()

# Enable CORS for the frontend connection
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins for local dev
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class GenerateRequest(BaseModel):
    text: str

class GenerateResponse(BaseModel):
    notes: str
    quiz: Any
    plan: str

class WeaknessRequest(BaseModel):
    topics: list[str]

class WeaknessResponse(BaseModel):
    weakness: str
    suggestion: str

@app.post("/generate", response_model=GenerateResponse)
async def generate_endpoint(req: GenerateRequest):
    if not req.text or not req.text.strip():
        raise HTTPException(status_code=400, detail="Input text cannot be empty.")
        
    result = generate_study_material(req.text)
    
    return GenerateResponse(
        notes=result.get("notes", ""),
        quiz=result.get("quiz", []),
        plan=result.get("plan", "")
    )

@app.post("/upload-pdf", response_model=GenerateResponse)
async def upload_pdf_endpoint(file: UploadFile = File(...)):
    if not file.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="File must be a PDF")
        
    try:
        reader = PyPDF2.PdfReader(file.file)
        text = ""
        for page in reader.pages:
            extracted = page.extract_text()
            if extracted:
                text += extracted + "\n"
        
        if not text.strip():
            raise HTTPException(status_code=400, detail="Could not extract any text from PDF")
            
        result = generate_study_material(text)
        
        return GenerateResponse(
            notes=result.get("notes", ""),
            quiz=result.get("quiz", []),
            plan=result.get("plan", "")
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/analyze-weakness", response_model=WeaknessResponse)
async def analyze_weakness_endpoint(req: WeaknessRequest):
    if not req.topics:
        return WeaknessResponse(weakness="No weak topics found.", suggestion="Keep up the good work!")
    
    result = analyze_weak_topics(req.topics)
    return WeaknessResponse(
        weakness=result.get("weakness", ""),
        suggestion=result.get("suggestion", "")
    )

# Safe base directory resolution
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
FRONTEND_DIR = os.path.join(BASE_DIR, "..", "frontend")

# Serve static files (CSS, JS, images)
if os.path.exists(FRONTEND_DIR):
    app.mount("/static", StaticFiles(directory=FRONTEND_DIR), name="static")

# Root endpoint - serve index.html
@app.get("/")
async def serve_root():
    index_path = os.path.join(FRONTEND_DIR, "index.html")
    if os.path.exists(index_path):
        return FileResponse(index_path)
    raise HTTPException(status_code=404, detail="index.html not found")

# Serve static files directly
@app.get("/style.css")
async def serve_css():
    css_path = os.path.join(FRONTEND_DIR, "style.css")
    if os.path.exists(css_path):
        return FileResponse(css_path, media_type="text/css")
    raise HTTPException(status_code=404, detail="style.css not found")

@app.get("/script.js")
async def serve_js():
    js_path = os.path.join(FRONTEND_DIR, "script.js")
    if os.path.exists(js_path):
        return FileResponse(js_path, media_type="application/javascript")
    raise HTTPException(status_code=404, detail="script.js not found")

# Catch-all route for SPA - serve index.html for any unmatched routes
@app.get("/{full_path:path}")
async def serve_spa(full_path: str):
    # Don't catch API routes or static files
    if (full_path.startswith("api/") or 
        full_path.startswith("generate") or 
        full_path.startswith("upload-pdf") or
        full_path.startswith("analyze-weakness") or
        full_path.endswith(".css") or
        full_path.endswith(".js") or
        full_path.endswith(".png") or
        full_path.endswith(".jpg") or
        full_path.endswith(".gif") or
        full_path.endswith(".svg")):
        raise HTTPException(status_code=404, detail="Not found")
    
    index_path = os.path.join(FRONTEND_DIR, "index.html")
    if os.path.exists(index_path):
        return FileResponse(index_path)
    raise HTTPException(status_code=404, detail="index.html not found")
