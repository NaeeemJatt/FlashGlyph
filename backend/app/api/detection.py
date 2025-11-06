"""
API endpoints for homoglyph detection
"""
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, Field
from typing import List, Optional
from app.core.detection_engine import DetectionEngine, DetectionResult

router = APIRouter()
detection_engine = DetectionEngine()


class DetectRequest(BaseModel):
    """Request model for detection endpoint"""
    text: str = Field(..., description="Text to analyze")
    check_whitelist: bool = Field(True, description="Check whitelist")
    check_blacklist: bool = Field(True, description="Check blacklist")


class DetectResponse(BaseModel):
    """Response model for detection endpoint"""
    original_string: str
    normalized_string: str
    skeleton: str
    status: str
    risk_score: float
    confidence_interval: List[float]
    homoglyphs: List[dict]
    script_mixing: dict
    script_mixing_ratio: float
    punycode: Optional[str] = None
    is_whitelisted: bool
    is_blacklisted: bool


class BatchDetectRequest(BaseModel):
    """Request model for batch detection"""
    texts: List[str] = Field(..., description="List of texts to analyze", max_items=1000)
    check_whitelist: bool = Field(True, description="Check whitelist")
    check_blacklist: bool = Field(True, description="Check blacklist")


class BatchDetectResponse(BaseModel):
    """Response model for batch detection"""
    results: List[DetectResponse]
    total_processed: int
    total_flagged: int


def _format_detection_result(result: DetectionResult) -> DetectResponse:
    """Format DetectionResult for API response"""
    return DetectResponse(
        original_string=result.original_string,
        normalized_string=result.normalized_string,
        skeleton=result.skeleton,
        status=result.status.value,
        risk_score=result.risk_score,
        confidence_interval=list(result.confidence_interval),
        homoglyphs=[
            {
                "position": h.position,
                "original_char": h.original_char,
                "unicode_point": h.unicode_point,
                "script": h.script.value,
                "skeleton_char": h.skeleton_char,
                "similarity_level": h.similarity_level,
                "confidence": h.confidence
            }
            for h in result.homoglyphs
        ],
        script_mixing=result.script_mixing,
        script_mixing_ratio=result.script_mixing_ratio,
        punycode=result.punycode,
        is_whitelisted=result.is_whitelisted,
        is_blacklisted=result.is_blacklisted,
    )


@router.post("/detect", response_model=DetectResponse, summary="Detect homoglyphs in a single string")
async def detect(request: DetectRequest):
    """
    Analyze a single string for homoglyphs.
    
    Returns detailed detection results including:
    - Detected homoglyphs with positions
    - Risk score (0-100)
    - Script mixing analysis
    - Skeleton representation
    """
    try:
        result = detection_engine.detect(
            request.text,
            check_whitelist=request.check_whitelist,
            check_blacklist=request.check_blacklist
        )
        return _format_detection_result(result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Detection error: {str(e)}")


@router.post("/batchDetect", response_model=BatchDetectResponse, summary="Batch detect homoglyphs")
async def batch_detect(request: BatchDetectRequest):
    """
    Analyze multiple strings in batch.
    
    Supports up to 1000 strings per request.
    Returns results for all inputs with summary statistics.
    """
    if len(request.texts) > 1000:
        raise HTTPException(
            status_code=400,
            detail="Maximum 1000 texts allowed per batch request"
        )
    
    try:
        results = []
        flagged_count = 0
        
        for text in request.texts:
            result = detection_engine.detect(
                text,
                check_whitelist=request.check_whitelist,
                check_blacklist=request.check_blacklist
            )
            formatted_result = _format_detection_result(result)
            results.append(formatted_result)
            
            if result.status != "CLEAN":
                flagged_count += 1
        
        return BatchDetectResponse(
            results=results,
            total_processed=len(results),
            total_flagged=flagged_count
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Batch detection error: {str(e)}")


@router.get("/confusionSets", summary="Get confusion sets mapping")
async def get_confusion_sets():
    """
    Get the current confusion sets mapping.
    
    Returns the mapping of confusable characters to their Latin equivalents.
    """
    # In production, this would load from the actual confusables file
    return {
        "confusables": detection_engine.confusables_map,
        "version": "TR-39-latest",
        "last_updated": "2025-01-01"
    }

