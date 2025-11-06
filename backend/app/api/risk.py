"""
API endpoints for risk scoring
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import List, Dict, Any
from app.core.detection_engine import DetectionEngine

router = APIRouter()
detection_engine = DetectionEngine()


class RiskScoreRequest(BaseModel):
    """Request model for risk scoring"""
    text: str = Field(..., description="Text to score")
    include_explanation: bool = Field(True, description="Include detailed explanation")


class RiskScoreResponse(BaseModel):
    """Response model for risk scoring"""
    text: str
    risk_score: float
    severity: str
    confidence_interval: List[float]
    explanation: Dict[str, Any]
    contributing_factors: List[Dict[str, Any]]


@router.post("/riskScore", response_model=RiskScoreResponse, summary="Calculate risk score")
async def calculate_risk_score(request: RiskScoreRequest):
    """
    Calculate detailed risk score for a string.
    
    Provides:
    - Risk score (0-100)
    - Severity level (Low, Medium, High, Critical)
    - Confidence interval
    - Contributing factors explanation
    """
    try:
        result = detection_engine.detect(request.text)
        
        # Determine severity
        if result.risk_score >= 70:
            severity = "Critical"
        elif result.risk_score >= 40:
            severity = "High"
        elif result.risk_score >= 20:
            severity = "Medium"
        else:
            severity = "Low"
        
        # Build explanation
        explanation = {
            "status": result.status.value,
            "homoglyph_count": len(result.homoglyphs),
            "script_mixing_ratio": result.script_mixing_ratio,
            "scripts_detected": list(result.script_mixing.keys()),
        }
        
        # Contributing factors
        contributing_factors = []
        
        if result.homoglyphs:
            contributing_factors.append({
                "factor": "Homoglyph characters detected",
                "impact": "high" if len(result.homoglyphs) > 2 else "medium",
                "details": f"{len(result.homoglyphs)} suspicious characters found"
            })
        
        if result.script_mixing_ratio > 0.2:
            contributing_factors.append({
                "factor": "High script mixing detected",
                "impact": "high",
                "details": f"Script mixing ratio: {result.script_mixing_ratio:.2%}"
            })
        
        if result.status.value in ["SPOOF", "HIGH_RISK"]:
            contributing_factors.append({
                "factor": "Suspicious status",
                "impact": "critical",
                "details": f"Detection status: {result.status.value}"
            })
        
        response_data = {
            "text": request.text,
            "risk_score": round(result.risk_score, 2),
            "severity": severity,
            "confidence_interval": list(result.confidence_interval),
            "explanation": explanation if request.include_explanation else {},
            "contributing_factors": contributing_factors if request.include_explanation else []
        }
        
        return RiskScoreResponse(**response_data)
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Risk scoring error: {str(e)}")

