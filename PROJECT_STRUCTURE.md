# FlashGlyph Project Structure

## Overview

FlashGlyph is a full-stack homoglyph detection system with a FastAPI backend and React frontend.

## Directory Structure

```
FlashGlyph/
├── backend/                    # FastAPI backend
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py            # FastAPI application entry point
│   │   ├── api/               # API route handlers
│   │   │   ├── __init__.py
│   │   │   ├── detection.py   # Detection endpoints (/detect, /batchDetect)
│   │   │   ├── risk.py        # Risk scoring endpoint (/riskScore)
│   │   │   └── lists.py       # Whitelist/blacklist management
│   │   ├── core/              # Core business logic
│   │   │   ├── __init__.py
│   │   │   ├── config.py      # Configuration settings
│   │   │   └── detection_engine.py  # Main detection engine
│   │   ├── models/            # Database models (for future use)
│   │   │   └── __init__.py
│   │   └── services/          # Business logic services (for future use)
│   │       └── __init__.py
│   ├── requirements.txt       # Python dependencies
│   ├── run.py                 # Development server runner
│   └── .gitignore
│
├── frontend/                   # React + TypeScript + Vite frontend
│   ├── src/
│   │   ├── main.tsx           # React app entry point
│   │   ├── App.tsx            # Main app component with routing
│   │   ├── index.css          # Global styles (Tailwind)
│   │   ├── components/        # Reusable components
│   │   │   ├── Layout.tsx            # Main layout with navigation
│   │   │   ├── DetectionVisualization.tsx  # Character highlighting
│   │   │   └── RiskScoreDisplay.tsx   # Risk score visualization
│   │   ├── pages/             # Page components
│   │   │   ├── HomePage.tsx          # Main detection interface
│   │   │   ├── BatchPage.tsx         # Batch processing interface
│   │   │   └── APIDocsPage.tsx       # API documentation
│   │   └── services/          # API client
│   │       └── api.ts         # Axios-based API client
│   ├── package.json
│   ├── vite.config.ts         # Vite configuration
│   ├── tsconfig.json          # TypeScript configuration
│   ├── tailwind.config.js     # Tailwind CSS configuration
│   ├── postcss.config.js      # PostCSS configuration
│   ├── index.html             # HTML template
│   └── .gitignore
│
├── README.md                   # Project overview
├── SETUP.md                    # Detailed setup instructions
├── PROJECT_STRUCTURE.md        # This file
└── .gitignore                  # Git ignore rules

## Key Components

### Backend

#### Detection Engine (`backend/app/core/detection_engine.py`)
- Implements Unicode TR-39 skeleton algorithm
- Normalization (NFKD) and diacritic stripping
- Script detection and mixing analysis
- Risk score calculation
- Punycode/IDN handling

#### API Endpoints (`backend/app/api/`)
- `/api/v1/detect` - Single string detection
- `/api/v1/batchDetect` - Batch processing (up to 1000 strings)
- `/api/v1/riskScore` - Detailed risk scoring with explanations
- `/api/v1/whitelist` - Whitelist management
- `/api/v1/blacklist` - Blacklist management
- `/api/v1/confusionSets` - Get confusion mappings

### Frontend

#### Pages
- **HomePage**: Real-time single string detection with visualization
- **BatchPage**: File upload and batch processing interface
- **APIDocsPage**: Interactive API documentation

#### Components
- **DetectionVisualization**: Highlights suspicious characters by script
- **RiskScoreDisplay**: Shows risk score with severity indicators
- **Layout**: Navigation and page structure

## Data Flow

1. User enters text in frontend
2. Frontend sends POST request to `/api/v1/detect`
3. Backend detection engine:
   - Normalizes input (NFKD)
   - Generates skeleton using confusables mapping
   - Detects homoglyphs by comparing original and skeleton
   - Calculates script mixing ratio
   - Computes risk score
   - Returns structured response
4. Frontend displays results with visual highlighting

## Features Implemented

✅ Unicode TR-39 skeleton algorithm
✅ Normalization and diacritic stripping
✅ Script mixing detection
✅ Risk scoring (0-100)
✅ Punycode/IDN handling
✅ Real-time character highlighting
✅ Batch processing
✅ Whitelist/Blacklist management
✅ RESTful API with OpenAPI docs
✅ Modern React frontend with TypeScript
✅ Responsive UI with Tailwind CSS

## Future Enhancements

- [ ] Full Unicode TR-39 confusables.txt loading
- [ ] Siamese CNN model integration
- [ ] Database persistence for whitelist/blacklist
- [ ] User authentication and feedback system
- [ ] ML model training pipeline
- [ ] Performance optimization and caching
- [ ] Docker containerization
- [ ] CI/CD pipeline

