from fastapi import FastAPI
from routers.interview import router as interview_router
from fastapi.middleware.cors import CORSMiddleware
from slowapi.errors import RateLimitExceeded          
from slowapi import _rate_limit_exceeded_handler       
from rate_limiter import limiter

app = FastAPI(
    version="1.0.0",
    title="Ai Interview Platform Service",
    description="AI Interview Platform Service using FastAPI ",
    
)

app.state.limiter = limiter                                                  
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

origins = [
    "https://ai-interview-platform-1-5olp.onrender.com"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(interview_router)