"""
FlashGlyph - Main FastAPI Application
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.api import detection, risk, lists
from app.core.config import settings

app = FastAPI(
    title="FlashGlyph API",
    description="Advanced Homoglyph Detection and Risk Scoring API",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(detection.router, prefix="/api/v1", tags=["Detection"])
app.include_router(risk.router, prefix="/api/v1", tags=["Risk Scoring"])
app.include_router(lists.router, prefix="/api/v1", tags=["Lists"])


@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "service": "FlashGlyph",
        "version": "1.0.0",
        "status": "operational",
        "docs": "/api/docs"
    }


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

