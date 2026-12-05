
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes.resume_routes import router as resume_router
from routes.interview_routes import router as interview_router
from routes.skills_routes import router as skills_router
from routes.recommendation_routes import router as recommendation_router
from routes.chat_routes import router as chat_router
from routes.group_discussion_routes import router as group_discussion_router

app = FastAPI(
    title="CareerAI AI Service",
    description="AI-powered career and interview assistance API",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

app.include_router(resume_router)
app.include_router(interview_router)
app.include_router(skills_router)
app.include_router(recommendation_router)
app.include_router(chat_router)
app.include_router(group_discussion_router)


@app.get("/")
def home():
    return {
        "success": True,
        "message": "CareerAI AI Service is running"
    }


@app.get("/health")
def health_check():
    return {
        "success": True,
        "status": "healthy"
    }
