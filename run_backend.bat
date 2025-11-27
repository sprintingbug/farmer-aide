@echo off
cd /d "D:\dev\farmer aide"
call .\.venv\Scripts\activate
cd backend
python main.py
pause
