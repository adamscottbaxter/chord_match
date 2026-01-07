# Chord Match - Guitar Song Finder

A web application that helps guitarists find songs to learn based on the chords they know and their skill level.

## Features

- Select from 8 basic guitar chords (C, D, E, G, A, Em, Am, Dm)
- Choose your skill level (1-5)
- Get AI-powered song recommendations from Claude
- View YouTube tutorial links with thumbnails
- Clean, responsive UI built with React and Tailwind CSS

## Tech Stack

**Frontend:**
- React 18 + TypeScript
- Tailwind CSS
- Vite
- Axios

**Backend:**
- Python 3.11
- Flask
- Anthropic Claude API
- Flask-CORS

**Deployment:**
- Docker + Docker Compose

## Getting Started

### Prerequisites

- Node.js 18+
- Python 3.10+
- Docker & Docker Compose
- Anthropic API Key ([Get one here](https://console.anthropic.com))

### Installation

1. Clone the repository
2. Set up your Anthropic API key in `.env` and `backend/.env`
3. Choose one of the following methods to run:

### Option 1: Run with Docker (Recommended)

```bash
# Edit .env and add your ANTHROPIC_API_KEY
docker-compose up --build
```

Access the app at http://localhost:3000

### Option 2: Run Locally

**Backend:**
```bash
cd backend
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
# Edit .env and add your ANTHROPIC_API_KEY
python app.py
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

Access the app at http://localhost:5173

## Usage

1. Select the chords you know by clicking the chord buttons
2. Choose your skill level (1 = Absolute Beginner, 5 = Expert)
3. Click "Find Songs"
4. Browse the recommended songs and click tutorial links to learn

## API Endpoints

- `GET /api/health` - Health check
- `POST /api/find-songs` - Get song recommendations

## Cost Estimates

- Anthropic Claude API: ~$0.01-0.05 per search
- Estimated cost for 100 searches: $1-5

## License

MIT License

## Contributing

Pull requests are welcome!
