@echo off
title NovaStudy Local Server
echo ===================================================
echo Starting NovaStudy Backend...
echo Keep this window open while using the platform!
echo You can close it when you are done.
echo ===================================================

cd /d "%~dp0"

if not exist ".venv\Scripts\activate.bat" goto novenv

call ".venv\Scripts\activate.bat"

echo Opening your web browser to http://localhost:8000 ...
start http://localhost:8000

cd backend
echo Starting FastAPI with uvicorn...
python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload

echo.
echo Server has stopped.
pause
exit /b

:novenv
echo Error: Virtual environment (.venv) not found!
echo Please make sure the .venv directory exists.
pause
exit /b
