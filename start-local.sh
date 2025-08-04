#!/bin/bash

echo "MVM Gayrimenkul Local Server Starting..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "Error: Node.js is not installed"
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi

# Check if package.json exists
if [ ! -f "package.json" ]; then
    echo "Error: package.json not found"
    echo "Make sure you are in the project directory"
    exit 1
fi

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    npm install
fi

# Check if .env.local exists, if not copy from .env.example
if [ ! -f ".env.local" ]; then
    if [ -f ".env.example" ]; then
        echo "Creating .env.local from .env.example..."
        cp .env.example .env.local
        echo "Please edit .env.local with your actual database credentials"
        read -p "Press Enter to continue..."
    else
        echo "Warning: No .env.local or .env.example found"
        echo "You may need to create environment variables manually"
    fi
fi

# Start the development server
echo "Starting development server..."
echo "Open your browser to: http://localhost:5000"
npm run dev