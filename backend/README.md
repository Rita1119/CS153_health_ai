# Health AI — FastAPI backend

## Run locally

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
# Edit .env and paste your USDA_API_KEY
uvicorn main:app --reload --port 8000
```

Docs: http://127.0.0.1:8000/docs

## If you see "Stale backend on port 8000"

An old server may still be running without exercise/goals routes.

```powershell
# Find what is using port 8000
netstat -ano | findstr ":8000"

# Kill it (replace 12345 with the PID from the last column)
taskkill /PID 12345 /F

# Start fresh
cd backend
.\.venv\Scripts\Activate.ps1
uvicorn main:app --reload --port 8000
```

Check: http://127.0.0.1:8000/health should show `"features": ["nutrition", "exercise", "goals"]`

## Test nutrition endpoint

```powershell
curl -X POST http://127.0.0.1:8000/nutrition/analyze `
  -H "Content-Type: application/json" `
  -d "{\"ingredients\": \"chicken, rice\"}"
```
