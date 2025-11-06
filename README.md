# FlashGlyph - Homoglyph Detection System

FlashGlyph is a security service designed to detect and neutralize sophisticated character-level spoofing attacks using homoglyphs. The system combines standardized Unicode TR-39 algorithms with comprehensive homoglyph detection for fast, accurate identification of visually similar characters.

## Features

### Core Capabilities
- **Unicode TR-39 Detection**: Standards-based skeleton algorithm for fast homoglyph detection
- **Comprehensive Database**: 200+ homoglyph mappings (Cyrillic, Greek, Fullwidth, Mathematical variants)
- **Real-time Analysis**: Fast character-by-character analysis
- **Risk Scoring**: Risk scores (0-100) with confidence intervals
- **Script Mixing Detection**: Identifies dangerous character mixing across scripts
- **Punycode/IDN Handling**: Full support for Internationalized Domain Names
- **Normalization**: Unicode NFKD normalization and diacritic stripping
- **Enhanced Visualization**: Clear distinction between normal English characters and homoglyphs

### Supported Input Types
- Domain names (Unicode and Punycode)
- Email addresses
- URLs
- Arbitrary text strings
- Batch processing for large datasets

### Detection Methods
1. **Unicode TR-39 Skeleton Mapping**: Fast, standards-based detection using confusables mapping
2. **Script Detection**: Advanced Unicode range-based script identification
3. **Visual Similarity Analysis**: Character-level similarity assessment
4. **Risk Scoring**: Multi-factor risk assessment based on homoglyph count, script mixing, and similarity levels

### User Interface
- **Enhanced Character Visualization**: Clear visual distinction between normal English and homoglyphs
- **Character Breakdown**: Detailed analysis showing which characters are safe vs suspicious
- **Summary Statistics**: Total characters, normal English count, and homoglyph count
- **Character-by-Character Details**: Position, Unicode info, script type, and status for each character
- **Risk Score Visualization**: Color-coded risk indicators
- **Script Mixing Analysis**: Visual representation of script distribution
- **Batch Processing**: Analyze multiple strings at once
- **Dark Mode**: Full site-wide dark mode support
- **Modern UI**: Beautiful, responsive design with glassmorphism effects

## Project Structure

```
FlashGlyph/
├── backend/              # FastAPI backend service
│   ├── app/
│   │   ├── api/         # API endpoints
│   │   ├── core/        # Core detection engine
│   │   ├── models/      # Database models
│   │   └── services/    # Business logic
│   └── requirements.txt
├── frontend/            # React/Next.js frontend
│   ├── src/
│   │   ├── components/  # UI components
│   │   ├── pages/       # Pages/routes
│   │   └── services/    # API client
│   └── package.json
└── README.md
```

## Quick Start

### Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python run.py
# Or: uvicorn app.main:app --reload
```

The API will be available at `http://localhost:8000`
API documentation: `http://localhost:8000/api/docs`

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend will be available at `http://localhost:3000`

For detailed setup instructions, see [SETUP.md](SETUP.md)

## API Endpoints

- `POST /api/v1/detect` - Single string detection
- `POST /api/v1/batchDetect` - Batch processing
- `POST /api/v1/riskScore` - Risk score calculation
- `GET /api/v1/confusionSets` - Get confusion mappings
- `GET /api/v1/whitelist` - Manage whitelist
- `POST /api/v1/whitelist` - Add to whitelist
- `GET /api/v1/blacklist` - Manage blacklist
- `POST /api/v1/blacklist` - Add to blacklist

## Performance Targets

- **Latency**: P95 < 30ms for TR-39 detection
- **Throughput**: 5,000+ requests per second
- **Accuracy**: AUC > 0.95
- **False Positive Rate**: < 1.0%
- **Availability**: 99.99% uptime

## License

MIT License

