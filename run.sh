#!/bin/bash

# --------------------------------------------------
# RAG-QA System Runner
# Starts backend (FastAPI) and frontend (Next.js)
# --------------------------------------------------

set -e

PROJECT_ROOT=$(pwd)

# Check Python
if ! command -v python &> /dev/null; then
  echo "❌ Python is not installed. Please install Python first."
  exit 1
fi

# Check Node.js
if ! command -v npm &> /dev/null; then
  echo "❌ Node.js / npm is not installed. Please install Node.js first."
  exit 1
fi

# Activate virtual environment if it exists
if [ -d "venv" ]; then
  echo "✅ Activating Python virtual environment"
  source venv/bin/activate
else
  echo "⚠️  No virtual environment found. Using system Python"
fi

# Start backend
echo "🚀 Starting FastAPI backend..."
uvicorn app.main:app --host 127.0.0.1 --port 8000 &
BACKEND_PID=$!

# Install frontend deps if node_modules is missing
echo "🔍 Checking frontend dependencies..."
cd frontend
if [ ! -d "node_modules" ]; then
  echo "📦 node_modules not found — running npm install..."
  npm install
fi

# Start frontend
echo "🚀 Starting Next.js frontend..."
npm run dev &
FRONTEND_PID=$!

cd "$PROJECT_ROOT"

echo ""
echo "✅ RAG-QA System is running"
echo "🔗 Backend  : http://127.0.0.1:8000"
echo "🔗 Frontend : http://localhost:3000"
echo ""

echo "Press CTRL+C to stop both services"

# Graceful shutdown
trap "echo '🛑 Shutting down...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit 0" SIGINT SIGTERM

wait
