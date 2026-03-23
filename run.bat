@echo off
echo ====================================================
echo   VERIFYWISE - AI AUDIT SYSTEM STARTUP SCRIPT
echo ====================================================
echo.
echo Starting FastAPI Backend Services...
start cmd /k "cd /d "%~dp0" && .\venv\Scripts\python.exe -m uvicorn backend.main:app --reload --host 0.0.0.1 --port 8000"

echo Starting React Frontend Dashboard...
start cmd /k "cd /d "%~dp0frontend" && npm run dev"

echo.
echo Setup Complete! 
echo - Backend API: http://127.0.0.1:8000/
echo - Frontend UI: http://localhost:5173/
echo.
echo Keep the new command windows open to run the services.
