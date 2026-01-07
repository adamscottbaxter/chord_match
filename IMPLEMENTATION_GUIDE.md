# Chord Match - Complete Implementation Guide

This guide provides step-by-step, copy-paste instructions to build the Chord Match application from scratch.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Project Setup](#project-setup)
3. [Backend Implementation](#backend-implementation)
4. [Frontend Implementation](#frontend-implementation)
5. [Docker Configuration](#docker-configuration)
6. [Running the Application](#running-the-application)
7. [Testing](#testing)
8. [Troubleshooting](#troubleshooting)

---

## Prerequisites

Before starting, ensure you have:

- **Node.js** 18+ installed ([nodejs.org](https://nodejs.org))
- **Python** 3.10+ installed ([python.org](https://python.org))
- **Docker** and **Docker Compose** installed ([docker.com](https://docker.com))
- **Anthropic API Key** (get free credits at [console.anthropic.com](https://console.anthropic.com))
- **Git** (optional, for version control)
- A code editor (VS Code recommended)

---

## Project Setup

### Step 1: Create Project Directory Structure

```bash
# Navigate to your projects folder
cd ~/projects

# Create main project directory (if not already created)
mkdir -p chord_match
cd chord_match

# Create directory structure
mkdir -p backend/routes backend/services
mkdir -p frontend/src/components frontend/src/services frontend/src/types frontend/public
```

### Step 2: Initialize Git (Optional)

```bash
git init
```

Create `.gitignore` in project root:

```bash
cat > .gitignore << 'EOF'
# Environment variables
.env
.env.local

# Python
__pycache__/
*.py[cod]
*$py.class
*.so
.Python
venv/
env/
ENV/

# Node
node_modules/
dist/
build/
*.log

# IDE
.vscode/
.idea/
*.swp
*.swo

# OS
.DS_Store
Thumbs.db
EOF
```

---

## Backend Implementation

### Step 1: Set Up Python Virtual Environment

```bash
cd backend

# Create virtual environment
python3 -m venv venv

# Activate virtual environment
# On macOS/Linux:
source venv/bin/activate
# On Windows:
# venv\Scripts\activate
```

### Step 2: Create requirements.txt

```bash
cat > requirements.txt << 'EOF'
Flask==3.0.0
flask-cors==4.0.0
anthropic==0.18.0
python-dotenv==1.0.0
requests==2.31.0
gunicorn==21.2.0
EOF
```

### Step 3: Install Dependencies

```bash
pip install -r requirements.txt
```

### Step 4: Create Environment Variables File

```bash
cat > .env.example << 'EOF'
ANTHROPIC_API_KEY=your_api_key_here
FLASK_ENV=development
CORS_ORIGINS=http://localhost:5173
PORT=5000
EOF

# Copy to actual .env file
cp .env.example .env
```

**IMPORTANT**: Edit `.env` and replace `your_api_key_here` with your actual Anthropic API key.

```bash
# Edit the .env file with your API key
nano .env  # or use your preferred editor
```

### Step 5: Create Claude Service

Create `services/claude_service.py`:

```python
import os
import json
import re
from anthropic import Anthropic

class ClaudeService:
    def __init__(self):
        api_key = os.getenv('ANTHROPIC_API_KEY')
        if not api_key:
            raise ValueError("ANTHROPIC_API_KEY environment variable is not set")
        self.client = Anthropic(api_key=api_key)
        self.model = "claude-3-5-sonnet-20241022"

    def get_song_recommendations(self, chords, skill_level):
        """
        Get song recommendations from Claude based on chords and skill level.

        Args:
            chords: List of chord names (e.g., ['C', 'G', 'Am'])
            skill_level: Integer from 1-5 representing skill level

        Returns:
            List of song dictionaries with title, artist, description, and tutorials
        """
        skill_descriptions = {
            1: "Absolute Beginner - just started learning guitar, needs very simple songs with slow chord changes",
            2: "Beginner - can play basic chords but still developing muscle memory and strumming",
            3: "Intermediate - comfortable with chord changes, can handle moderate tempo songs",
            4: "Advanced - proficient with complex chord progressions and faster songs",
            5: "Expert - can play challenging songs with complex techniques"
        }

        skill_description = skill_descriptions.get(skill_level, skill_descriptions[2])
        chords_str = ", ".join(chords)

        prompt = f"""You are a guitar instructor helping students find songs to learn.

The student knows these chords: {chords_str}
Their skill level is: {skill_description}

Please recommend exactly 5 songs that:
1. Use ONLY the chords they know (or a subset of them)
2. Match their skill level appropriately
3. Are popular/well-known songs with good YouTube tutorials available

For each song, provide:
- Song title and artist
- Brief description of why it's a good match (difficulty, strumming pattern, chord progression)
- 1-2 YouTube tutorial URLs that are high-quality and beginner-friendly

Return your response as a valid JSON array with this exact structure:
[
  {{
    "title": "Song Title",
    "artist": "Artist Name",
    "description": "Why this song is good for this skill level and these chords...",
    "tutorials": [
      {{
        "title": "Descriptive tutorial title",
        "url": "https://youtube.com/watch?v=VIDEO_ID"
      }}
    ]
  }}
]

IMPORTANT: Return ONLY the JSON array, no additional text before or after."""

        try:
            message = self.client.messages.create(
                model=self.model,
                max_tokens=4096,
                messages=[
                    {"role": "user", "content": prompt}
                ]
            )

            response_text = message.content[0].text

            # Extract JSON from response (in case Claude adds extra text)
            json_match = re.search(r'\[.*\]', response_text, re.DOTALL)
            if json_match:
                response_text = json_match.group(0)

            songs = json.loads(response_text)

            # Add YouTube thumbnails
            for song in songs:
                for tutorial in song.get('tutorials', []):
                    video_id = self._extract_video_id(tutorial['url'])
                    if video_id:
                        tutorial['thumbnail'] = f"https://img.youtube.com/vi/{video_id}/maxresdefault.jpg"
                    else:
                        tutorial['thumbnail'] = ""

            return songs

        except json.JSONDecodeError as e:
            print(f"Failed to parse Claude response as JSON: {e}")
            print(f"Response was: {response_text}")
            raise ValueError("Failed to parse AI response")
        except Exception as e:
            print(f"Error calling Claude API: {e}")
            raise

    def _extract_video_id(self, url):
        """Extract YouTube video ID from various URL formats."""
        patterns = [
            r'(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})',
            r'youtube\.com\/embed\/([a-zA-Z0-9_-]{11})',
            r'youtube\.com\/v\/([a-zA-Z0-9_-]{11})'
        ]

        for pattern in patterns:
            match = re.search(pattern, url)
            if match:
                return match.group(1)
        return None
```

### Step 6: Create Songs Route

Create `routes/songs.py`:

```python
from flask import Blueprint, request, jsonify
from services.claude_service import ClaudeService

songs_bp = Blueprint('songs', __name__)
claude_service = ClaudeService()

VALID_CHORDS = ['C', 'D', 'E', 'G', 'A', 'Em', 'Am', 'Dm']

@songs_bp.route('/find-songs', methods=['POST'])
def find_songs():
    """
    Find song recommendations based on chords and skill level.

    Request body:
        {
            "chords": ["C", "G", "Am"],
            "skillLevel": 2
        }

    Response:
        {
            "songs": [...]
        }
    """
    try:
        data = request.get_json()

        if not data:
            return jsonify({"error": "Request body must be JSON"}), 400

        chords = data.get('chords', [])
        skill_level = data.get('skillLevel')

        # Validation
        if not chords or not isinstance(chords, list):
            return jsonify({"error": "chords must be a non-empty array"}), 400

        if not skill_level or not isinstance(skill_level, int):
            return jsonify({"error": "skillLevel must be an integer"}), 400

        if skill_level < 1 or skill_level > 5:
            return jsonify({"error": "skillLevel must be between 1 and 5"}), 400

        # Validate chords
        invalid_chords = [c for c in chords if c not in VALID_CHORDS]
        if invalid_chords:
            return jsonify({
                "error": f"Invalid chords: {', '.join(invalid_chords)}. Valid chords are: {', '.join(VALID_CHORDS)}"
            }), 400

        # Get recommendations from Claude
        songs = claude_service.get_song_recommendations(chords, skill_level)

        return jsonify({"songs": songs}), 200

    except ValueError as e:
        return jsonify({"error": str(e)}), 500
    except Exception as e:
        print(f"Unexpected error: {e}")
        return jsonify({"error": "Internal server error"}), 500

@songs_bp.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint."""
    return jsonify({"status": "healthy"}), 200
```

### Step 7: Create Main Flask App

Create `app.py`:

```python
import os
from flask import Flask
from flask_cors import CORS
from dotenv import load_dotenv
from routes.songs import songs_bp

# Load environment variables
load_dotenv()

app = Flask(__name__)

# Configure CORS
cors_origins = os.getenv('CORS_ORIGINS', 'http://localhost:5173').split(',')
CORS(app, resources={r"/api/*": {"origins": cors_origins}})

# Register blueprints
app.register_blueprint(songs_bp, url_prefix='/api')

@app.route('/')
def index():
    return {
        "message": "Chord Match API",
        "version": "1.0.0",
        "endpoints": {
            "/api/find-songs": "POST - Find song recommendations",
            "/api/health": "GET - Health check"
        }
    }

if __name__ == '__main__':
    port = int(os.getenv('PORT', 5000))
    debug = os.getenv('FLASK_ENV') == 'development'
    app.run(host='0.0.0.0', port=port, debug=debug)
```

### Step 8: Test Backend

```bash
# Make sure virtual environment is activated
source venv/bin/activate

# Run the Flask app
python app.py
```

You should see output like:
```
 * Running on http://0.0.0.0:5000
```

Test the health endpoint in another terminal:
```bash
curl http://localhost:5000/api/health
```

Should return: `{"status":"healthy"}`

Test the find-songs endpoint:
```bash
curl -X POST http://localhost:5000/api/find-songs \
  -H "Content-Type: application/json" \
  -d '{"chords": ["C", "G", "Am"], "skillLevel": 2}'
```

Stop the server (Ctrl+C) when done testing.

---

## Frontend Implementation

### Step 1: Create Vite React TypeScript Project

```bash
# Navigate back to project root
cd ..

# Remove the empty frontend directory we created earlier
rm -rf frontend

# Create React + TypeScript app with Vite
npm create vite@latest frontend -- --template react-ts

cd frontend
```

### Step 2: Install Dependencies

```bash
# Install base dependencies
npm install

# Install additional dependencies
npm install axios

# Install Tailwind CSS
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

### Step 3: Configure Tailwind CSS

Edit `tailwind.config.js`:

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

Replace `src/index.css` with:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
```

### Step 4: Create Environment Variables

```bash
cat > .env << 'EOF'
VITE_API_BASE_URL=http://localhost:5000
EOF
```

### Step 5: Create TypeScript Types

Create `src/types/index.ts`:

```typescript
export interface Song {
  title: string;
  artist: string;
  description: string;
  tutorials: Tutorial[];
}

export interface Tutorial {
  title: string;
  url: string;
  thumbnail: string;
}

export interface SearchRequest {
  chords: string[];
  skillLevel: number;
}

export interface SearchResponse {
  songs: Song[];
}

export const AVAILABLE_CHORDS = [
  'C', 'D', 'E', 'G', 'A', 'Em', 'Am', 'Dm'
] as const;

export type ChordType = typeof AVAILABLE_CHORDS[number];

export const SKILL_LEVELS = [
  { value: 1, label: 'Absolute Beginner' },
  { value: 2, label: 'Beginner' },
  { value: 3, label: 'Intermediate' },
  { value: 4, label: 'Advanced' },
  { value: 5, label: 'Expert' }
] as const;
```

### Step 6: Create API Service

Create `src/services/api.ts`:

```typescript
import axios from 'axios';
import type { SearchRequest, SearchResponse } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const findSongs = async (request: SearchRequest): Promise<SearchResponse> => {
  const response = await apiClient.post<SearchResponse>('/api/find-songs', request);
  return response.data;
};

export const checkHealth = async (): Promise<{ status: string }> => {
  const response = await apiClient.get('/api/health');
  return response.data;
};
```

### Step 7: Create ChordSelector Component

Create `src/components/ChordSelector.tsx`:

```typescript
import React from 'react';
import type { ChordType } from '../types';
import { AVAILABLE_CHORDS } from '../types';

interface ChordSelectorProps {
  selectedChords: ChordType[];
  onToggleChord: (chord: ChordType) => void;
}

export const ChordSelector: React.FC<ChordSelectorProps> = ({
  selectedChords,
  onToggleChord,
}) => {
  const isSelected = (chord: ChordType) => selectedChords.includes(chord);

  return (
    <div className="w-full">
      <label className="block text-lg font-semibold text-gray-700 mb-3">
        Select Chords You Know
      </label>
      <div className="grid grid-cols-4 gap-3">
        {AVAILABLE_CHORDS.map((chord) => (
          <button
            key={chord}
            onClick={() => onToggleChord(chord)}
            className={`
              py-3 px-4 rounded-lg font-semibold text-lg transition-all duration-200
              ${
                isSelected(chord)
                  ? 'bg-blue-600 text-white shadow-lg transform scale-105'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }
            `}
          >
            {chord}
          </button>
        ))}
      </div>
      {selectedChords.length > 0 && (
        <p className="mt-3 text-sm text-gray-600">
          Selected: {selectedChords.join(', ')}
        </p>
      )}
    </div>
  );
};
```

### Step 8: Create SkillLevelSlider Component

Create `src/components/SkillLevelSlider.tsx`:

```typescript
import React from 'react';
import { SKILL_LEVELS } from '../types';

interface SkillLevelSliderProps {
  skillLevel: number;
  onSkillLevelChange: (level: number) => void;
}

export const SkillLevelSlider: React.FC<SkillLevelSliderProps> = ({
  skillLevel,
  onSkillLevelChange,
}) => {
  return (
    <div className="w-full">
      <label className="block text-lg font-semibold text-gray-700 mb-3">
        Your Skill Level
      </label>
      <div className="space-y-2">
        {SKILL_LEVELS.map((level) => (
          <button
            key={level.value}
            onClick={() => onSkillLevelChange(level.value)}
            className={`
              w-full py-3 px-4 rounded-lg font-medium text-left transition-all duration-200
              ${
                skillLevel === level.value
                  ? 'bg-green-600 text-white shadow-lg'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }
            `}
          >
            <span className="font-bold">{level.value}.</span> {level.label}
          </button>
        ))}
      </div>
    </div>
  );
};
```

### Step 9: Create SongResults Component

Create `src/components/SongResults.tsx`:

```typescript
import React from 'react';
import type { Song } from '../types';

interface SongResultsProps {
  songs: Song[];
}

export const SongResults: React.FC<SongResultsProps> = ({ songs }) => {
  if (songs.length === 0) {
    return null;
  }

  return (
    <div className="w-full mt-8">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">
        Recommended Songs for You
      </h2>
      <div className="space-y-6">
        {songs.map((song, index) => (
          <div
            key={index}
            className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow"
          >
            <h3 className="text-xl font-bold text-gray-900">
              {song.title}
            </h3>
            <p className="text-gray-600 italic mb-3">{song.artist}</p>
            <p className="text-gray-700 mb-4">{song.description}</p>

            <div className="space-y-3">
              <h4 className="font-semibold text-gray-800">Tutorials:</h4>
              {song.tutorials.map((tutorial, tutIndex) => (
                <div
                  key={tutIndex}
                  className="flex items-start gap-4 bg-gray-50 p-3 rounded-lg"
                >
                  {tutorial.thumbnail && (
                    <img
                      src={tutorial.thumbnail}
                      alt={tutorial.title}
                      className="w-32 h-20 object-cover rounded"
                      onError={(e) => {
                        // Fallback if thumbnail fails to load
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  )}
                  <div className="flex-1">
                    <a
                      href={tutorial.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 font-medium hover:underline"
                    >
                      {tutorial.title}
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
```

### Step 10: Create SearchForm Component

Create `src/components/SearchForm.tsx`:

```typescript
import React, { useState } from 'react';
import type { ChordType, Song } from '../types';
import { ChordSelector } from './ChordSelector';
import { SkillLevelSlider } from './SkillLevelSlider';
import { SongResults } from './SongResults';
import { findSongs } from '../services/api';

export const SearchForm: React.FC = () => {
  const [selectedChords, setSelectedChords] = useState<ChordType[]>([]);
  const [skillLevel, setSkillLevel] = useState<number>(2);
  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleToggleChord = (chord: ChordType) => {
    setSelectedChords((prev) =>
      prev.includes(chord)
        ? prev.filter((c) => c !== chord)
        : [...prev, chord]
    );
  };

  const handleSubmit = async () => {
    if (selectedChords.length === 0) {
      setError('Please select at least one chord');
      return;
    }

    setLoading(true);
    setError(null);
    setSongs([]);

    try {
      const response = await findSongs({
        chords: selectedChords,
        skillLevel,
      });
      setSongs(response.songs);
    } catch (err) {
      console.error('Error fetching songs:', err);
      setError('Failed to fetch song recommendations. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-lg p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">
          Find Songs to Learn
        </h1>

        <div className="space-y-6">
          <ChordSelector
            selectedChords={selectedChords}
            onToggleChord={handleToggleChord}
          />

          <SkillLevelSlider
            skillLevel={skillLevel}
            onSkillLevelChange={setSkillLevel}
          />

          <button
            onClick={handleSubmit}
            disabled={loading || selectedChords.length === 0}
            className={`
              w-full py-4 px-6 rounded-lg font-bold text-lg transition-all duration-200
              ${
                loading || selectedChords.length === 0
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-xl'
              }
            `}
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <svg
                  className="animate-spin h-5 w-5 mr-3"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Finding Songs...
              </span>
            ) : (
              'Find Songs'
            )}
          </button>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}
        </div>
      </div>

      <SongResults songs={songs} />
    </div>
  );
};
```

### Step 11: Update App.tsx

Replace `src/App.tsx` with:

```typescript
import { SearchForm } from './components/SearchForm';

function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8">
      <SearchForm />
    </div>
  );
}

export default App;
```

### Step 12: Update main.tsx

Replace `src/main.tsx` with:

```typescript
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
```

### Step 13: Clean Up Unnecessary Files

```bash
# Remove default Vite files we don't need
rm src/App.css
```

### Step 14: Test Frontend

```bash
npm run dev
```

You should see:
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
```

Open [http://localhost:5173](http://localhost:5173) in your browser. The UI should load, but won't work yet until the backend is running.

---

## Docker Configuration

### Step 1: Create Backend Dockerfile

```bash
cd ../backend

cat > Dockerfile << 'EOF'
FROM python:3.11-slim

WORKDIR /app

# Install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY . .

# Expose port
EXPOSE 5000

# Run with gunicorn for production
CMD ["gunicorn", "--bind", "0.0.0.0:5000", "--workers", "2", "--timeout", "120", "app:app"]
EOF
```

### Step 2: Create Frontend Dockerfile

```bash
cd ../frontend

cat > Dockerfile << 'EOF'
FROM node:18-alpine as build

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci

# Copy source code
COPY . .

# Build the app
RUN npm run build

# Production stage with nginx
FROM nginx:alpine

# Copy built assets from build stage
COPY --from=build /app/dist /usr/share/nginx/html

# Copy nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
EOF
```

### Step 3: Create Nginx Configuration

```bash
cat > nginx.conf << 'EOF'
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;
}
EOF
```

### Step 4: Create docker-compose.yml

```bash
cd ..

cat > docker-compose.yml << 'EOF'
version: '3.8'

services:
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "5000:5000"
    environment:
      - ANTHROPIC_API_KEY=${ANTHROPIC_API_KEY}
      - FLASK_ENV=production
      - CORS_ORIGINS=http://localhost:3000,http://localhost
    volumes:
      - ./backend:/app
    restart: unless-stopped

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    ports:
      - "3000:80"
    depends_on:
      - backend
    restart: unless-stopped

networks:
  default:
    name: chord-match-network
EOF
```

### Step 5: Create Root .env File

```bash
cat > .env << 'EOF'
ANTHROPIC_API_KEY=your_api_key_here
EOF
```

**IMPORTANT**: Edit this `.env` file and add your actual Anthropic API key.

### Step 6: Update Frontend .env for Docker

```bash
cd frontend

# Update .env to use docker service name
cat > .env.production << 'EOF'
VITE_API_BASE_URL=http://localhost:5000
EOF
```

---

## Running the Application

### Option 1: Run Locally (Development Mode)

**Terminal 1 - Backend:**
```bash
cd backend
source venv/bin/activate
python app.py
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

Access the app at [http://localhost:5173](http://localhost:5173)

### Option 2: Run with Docker

```bash
# From project root
docker-compose up --build
```

Access the app at [http://localhost:3000](http://localhost:3000)

To run in detached mode:
```bash
docker-compose up -d
```

To stop:
```bash
docker-compose down
```

To view logs:
```bash
docker-compose logs -f
```

---

## Testing

### Test the Complete Flow

1. Open the application in your browser
2. Select a few chords (e.g., C, G, Am, D)
3. Choose a skill level (e.g., Beginner)
4. Click "Find Songs"
5. Wait 3-10 seconds for Claude to respond
6. Verify that:
   - 5 songs are displayed
   - Each song has title, artist, and description
   - Each song has 1-2 tutorial links
   - YouTube thumbnails are visible
   - Links open in new tabs

### Backend API Tests

Test health endpoint:
```bash
curl http://localhost:5000/api/health
```

Test find-songs endpoint:
```bash
curl -X POST http://localhost:5000/api/find-songs \
  -H "Content-Type: application/json" \
  -d '{
    "chords": ["C", "G", "Am", "Em"],
    "skillLevel": 2
  }'
```

Test validation (should return error):
```bash
curl -X POST http://localhost:5000/api/find-songs \
  -H "Content-Type: application/json" \
  -d '{
    "chords": ["C", "InvalidChord"],
    "skillLevel": 2
  }'
```

---

## Troubleshooting

### Backend Issues

**Problem**: `ANTHROPIC_API_KEY environment variable is not set`
- **Solution**: Make sure you've created `.env` file in the `backend` directory and added your API key

**Problem**: `ModuleNotFoundError: No module named 'flask'`
- **Solution**: Activate virtual environment and install dependencies:
  ```bash
  source venv/bin/activate
  pip install -r requirements.txt
  ```

**Problem**: `anthropic.APIError: 401 Unauthorized`
- **Solution**: Your API key is invalid. Get a new one from [console.anthropic.com](https://console.anthropic.com)

**Problem**: CORS errors in browser
- **Solution**: Make sure Flask-CORS is installed and CORS_ORIGINS in `.env` matches your frontend URL

### Frontend Issues

**Problem**: "Failed to fetch song recommendations"
- **Solution**: Make sure backend is running on port 5000
- **Solution**: Check `VITE_API_BASE_URL` in frontend `.env` file

**Problem**: Blank page or build errors
- **Solution**: Run `npm install` again
- **Solution**: Delete `node_modules` and `package-lock.json`, then run `npm install`

**Problem**: Tailwind styles not working
- **Solution**: Make sure `index.css` has the Tailwind directives
- **Solution**: Check that `tailwind.config.js` has correct content paths

### Docker Issues

**Problem**: `docker-compose` command not found
- **Solution**: Install Docker Desktop or use `docker compose` (without hyphen) on newer versions

**Problem**: Port already in use
- **Solution**: Stop other services using ports 3000 or 5000:
  ```bash
  lsof -ti:5000 | xargs kill -9
  lsof -ti:3000 | xargs kill -9
  ```

**Problem**: Environment variables not loading in Docker
- **Solution**: Make sure `.env` file is in the project root (same directory as `docker-compose.yml`)

### API Response Issues

**Problem**: Claude returns text instead of JSON
- **Solution**: The `claude_service.py` has regex extraction to handle this. Check logs for the raw response.

**Problem**: Thumbnails not loading
- **Solution**: Some videos don't have `maxresdefault.jpg`. The component has error handling to hide broken images.

**Problem**: Songs don't match selected chords
- **Solution**: Claude sometimes suggests songs with additional chords. You can add stricter validation in the prompt or post-process the results.

---

## Next Steps

### Improvements You Can Make

1. **Add loading skeletons** for better UX while waiting for results
2. **Implement caching** to avoid redundant API calls for same search
3. **Add favorites/bookmarks** (requires adding a database)
4. **Improve error messages** with more specific guidance
5. **Add unit tests** for components and API
6. **Add more chords** (barre chords, 7ths, etc.)
7. **Filter by genre** or decade
8. **Add search history** (local storage or database)
9. **Implement rate limiting** on backend to control costs
10. **Add user authentication** for personalized experience

### Cost Optimization

- **Cache responses**: Store results in Redis or database to avoid repeated API calls
- **Use smaller model**: Switch to `claude-3-haiku-20240307` for cheaper responses (lower quality)
- **Batch requests**: If you add history, implement "load more" instead of always requesting fresh data
- **Set max_tokens lower**: Reduce to 2048 if responses are too long

### Deployment to Production

1. **Get a domain name** (Namecheap, Google Domains, etc.)
2. **Deploy backend** to Railway, Render, or AWS
3. **Deploy frontend** to Vercel, Netlify, or Cloudflare Pages
4. **Set up environment variables** in your hosting platform
5. **Configure CORS** to allow your production domain
6. **Add HTTPS** (usually automatic with modern hosts)
7. **Set up monitoring** (Sentry, LogRocket, etc.)
8. **Add analytics** (Google Analytics, Plausible, etc.)

---

## Conclusion

You now have a fully functional Chord Match application! The complete stack includes:

✅ React + TypeScript frontend with Tailwind CSS
✅ Python Flask backend with Claude AI integration
✅ Docker containerization for easy deployment
✅ Clean, modular code structure
✅ Error handling and validation
✅ Responsive UI design

**Total build time**: ~30-60 minutes for copy-paste implementation

**Estimated API costs**: $0.01-0.05 per search, ~$1-5 for 100 searches

Enjoy building and learning guitar! 🎸
