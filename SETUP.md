# FlashGlyph Setup Guide

## Prerequisites

- Python 3.9+ 
- Node.js 18+ and npm
- PostgreSQL (optional, for production)
- Redis (optional, for caching)

## Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment:
```bash
python -m venv venv
```

3. Activate the virtual environment:
- On Windows: `venv\Scripts\activate`
- On macOS/Linux: `source venv/bin/activate`

4. Install dependencies:
```bash
pip install -r requirements.txt
```

5. Create a `.env` file in the `backend` directory:
```bash
cd backend
# Create .env file with the following content:
```

Create `backend/.env` with (optional):
```bash
# Application
DEBUG=false
SECRET_KEY=your-secret-key-change-in-production

# CORS (optional)
CORS_ORIGINS=http://localhost:3000,http://localhost:5173
```

6. Run the development server:
```bash
uvicorn app.main:app --reload
```

The API will be available at `http://localhost:8000`
API documentation: `http://localhost:8000/api/docs`

## Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. (Optional) Create a `.env` file in the `frontend` directory if you need to change the API URL:
```bash
cd frontend
```

Create `frontend/.env` with (optional):
```bash
# API Configuration (optional - defaults to http://localhost:8000)
VITE_API_URL=http://localhost:8000
```

4. Run the development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:3000`

## Testing the Application

1. Start the backend server (port 8000)
2. Start the frontend server (port 3000)
3. Open `http://localhost:3000` in your browser
4. Try some example strings:
   - `аррӏе.com` (Cyrillic spoof of apple.com)
   - `goоgle.com` (Cyrillic 'o' in google)
   - `admin@goоgle.com` (Email with homoglyph)

## Production Deployment

### Backend

1. Set up environment variables in production
2. Use a production ASGI server like Gunicorn with Uvicorn workers:
```bash
gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker
```

3. Set up reverse proxy (Nginx) for HTTPS and load balancing

### Frontend

1. Build the production bundle:
```bash
npm run build
```

2. Serve the `dist` folder with a static file server or CDN

## Configuration

Key configuration options in `backend/app/core/config.py`:

- `CORS_ORIGINS`: Allowed origins for CORS
- `DATABASE_URL`: PostgreSQL connection string
- `REDIS_URL`: Redis connection string
- `HIGH_RISK_THRESHOLD`: Risk score threshold (default: 70.0)
- `USE_ML_MODELS`: Enable ML models (requires trained models)

## Notes

- The detection engine uses a simplified confusables mapping for demonstration
- In production, load the full Unicode TR-39 confusables.txt file
- ML models (Siamese CNN) need to be trained and provided
- Database setup is optional for basic usage (whitelist/blacklist stored in memory)

