from fastapi import FastAPI
from routers.interview import router as interview_router

app = FastAPI(
    version="1.0.0",
    title="Ai Interview Platform Service",
    description="AI Interview Platform Service using FastAPI ",
    
)

app.include_router(interview_router)