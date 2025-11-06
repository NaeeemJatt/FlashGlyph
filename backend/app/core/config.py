"""
Configuration settings for FlashGlyph
"""
from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    """Application settings"""
    
    # Application
    APP_NAME: str = "FlashGlyph"
    DEBUG: bool = False
    API_V1_PREFIX: str = "/api/v1"
    
    # CORS
    CORS_ORIGINS: List[str] = ["http://localhost:3000", "http://localhost:5173"]
    
    # Database
    DATABASE_URL: str = "postgresql://user:password@localhost/flashglyph"
    
    # Redis
    REDIS_URL: str = "redis://localhost:6379/0"
    
    # Security
    SECRET_KEY: str = "your-secret-key-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
    # Performance
    MAX_WORKERS: int = 4
    CACHE_TTL: int = 3600
    
    # ML Models
    USE_ML_MODELS: bool = True
    ML_MODEL_PATH: str = "models/homoglyph_detector.pkl"
    CNN_MODEL_PATH: str = "models/siamese_cnn.pth"
    
    # Detection thresholds
    HIGH_RISK_THRESHOLD: float = 70.0
    MEDIUM_RISK_THRESHOLD: float = 40.0
    CONFIDENCE_INTERVAL: float = 0.90
    
    # Unicode data
    CONFUSABLES_FILE: str = "data/confusables.txt"
    TR39_DATA_URL: str = "https://www.unicode.org/Public/security/latest/confusables.txt"
    
    class Config:
        env_file = ".env"
        case_sensitive = True
        extra = "ignore"  # Ignore extra fields in .env file


settings = Settings()

