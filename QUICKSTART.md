# Chord Match - Quick Start Guide

## 🎸 What You Have

A complete, production-ready guitar song finder web application!

## 📁 Project Structure

```
chord_match/
├── backend/                    # Python Flask API
│   ├── services/
│   │   └── claude_service.py  # Claude AI integration
│   ├── routes/
│   │   └── songs.py           # API endpoints
│   ├── app.py                 # Flask app entry point
│   ├── requirements.txt       # Python dependencies
│   ├── Dockerfile            # Backend container
│   └── .env                  # Backend config (ADD YOUR API KEY HERE!)
│
├── frontend/                  # React + TypeScript UI
│   ├── src/
│   │   ├── components/       # React components
│   │   │   ├── ChordSelector.tsx
│   │   │   ├── SkillLevelSlider.tsx
│   │   │   ├── SearchForm.tsx
│   │   │   └── SongResults.tsx
│   │   ├── services/
│   │   │   └── api.ts        # Backend API client
│   │   ├── types/
│   │   │   └── index.ts      # TypeScript interfaces
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css         # Tailwind styles
│   ├── package.json
│   ├── Dockerfile           # Frontend container
│   └── nginx.conf          # Nginx config for production
│
├── docker-compose.yml       # Docker orchestration
├── .env                    # Docker environment vars (ADD YOUR API KEY HERE!)
├── README.md
├── PROJECT_SPECIFICATION.md
└── IMPLEMENTATION_GUIDE.md
```

## 🚀 How to Run (3 Steps)

### Step 1: Add Your Anthropic API Key

Edit these files and replace `your_api_key_here` with your actual API key:
- `.env` (root directory)
- `backend/.env`

Get your API key from: https://console.anthropic.com

### Step 2: Install Frontend Dependencies

```bash
cd frontend
npm install
cd ..
```

### Step 3: Choose Your Launch Method

**Option A - Docker (Production-like):**
```bash
docker-compose up --build
# Access at http://localhost:3000
```

**Option B - Local Development:**

Terminal 1 (Backend):
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python app.py
# Runs on http://localhost:5000
```

Terminal 2 (Frontend):
```bash
cd frontend
npm run dev
# Access at http://localhost:5173
```

## ✅ Testing

1. Open the app in your browser
2. Select a few chords (e.g., C, G, Am, D)
3. Choose skill level: Beginner
4. Click "Find Songs"
5. Wait 5-10 seconds for Claude AI to respond
6. You should see 5 song recommendations with YouTube tutorials!

## 🧪 API Testing

Test backend health:
```bash
curl http://localhost:5000/api/health
```

Test song recommendations:
```bash
curl -X POST http://localhost:5000/api/find-songs \
  -H "Content-Type: application/json" \
  -d '{"chords": ["C", "G", "Am"], "skillLevel": 2}'
```

## 🛠 Tech Stack

**Frontend:**
- React 18 + TypeScript
- Tailwind CSS for styling
- Vite for fast development
- Axios for API calls

**Backend:**
- Python 3.11 + Flask
- Anthropic Claude AI API
- Flask-CORS for cross-origin requests

**Infrastructure:**
- Docker + Docker Compose
- Nginx (for production frontend)
- Gunicorn (for production backend)

## 💰 Cost

- **Anthropic Claude API**: ~$0.01-0.05 per search
- **100 searches**: ~$1-5
- You get free credits when you sign up!

## 🐛 Troubleshooting

**Problem**: "ANTHROPIC_API_KEY environment variable is not set"
- **Fix**: Edit `.env` and `backend/.env` with your API key

**Problem**: Frontend can't connect to backend
- **Fix**: Make sure backend is running on port 5000
- **Fix**: Check `frontend/.env` has `VITE_API_BASE_URL=http://localhost:5000`

**Problem**: Docker containers won't start
- **Fix**: Make sure `.env` file exists in project root with your API key

**Problem**: npm install fails
- **Fix**: Make sure you have Node.js 18+ installed
- **Fix**: If using Node 17, you might need to upgrade

## 📚 Next Steps

Check out:
- [PROJECT_SPECIFICATION.md](PROJECT_SPECIFICATION.md) - Full technical specs
- [IMPLEMENTATION_GUIDE.md](IMPLEMENTATION_GUIDE.md) - Detailed build guide
- [README.md](README.md) - Project overview

## 🎉 You're Done!

Your Chord Match app is ready to use. Happy playing! 🎸
