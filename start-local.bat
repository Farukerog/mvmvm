@echo off
echo MVM Gayrimenkul Local Server Starting...

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Error: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

REM Check if package.json exists
if not exist package.json (
    echo Error: package.json not found
    echo Make sure you are in the project directory
    pause
    exit /b 1
)

REM Install dependencies if node_modules doesn't exist
if not exist node_modules (
    echo Installing dependencies...
    npm install
)

REM Check if .env.local exists, if not copy from .env.example
if not exist .env.local (
    if exist .env.example (
        echo Creating .env.local from .env.example...
        copy .env.example .env.local
        echo Please edit .env.local with your actual database credentials
        pause
    ) else (
        echo Warning: No .env.local or .env.example found
        echo You may need to create environment variables manually
    )
)

REM Start the development server
echo Starting development server...
echo Open your browser to: http://localhost:5000
npm run dev

pause