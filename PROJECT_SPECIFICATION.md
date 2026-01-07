# Chord Match - Guitar Song Finder Application

## Project Overview

**Purpose**: A web application that helps guitarists (especially beginners) find songs to learn based on the chords they know and their skill level.

**Target Users**: Guitar players of all levels, with a focus on beginners looking to find appropriate songs to practice.

**Core Functionality**: Users select chords they know, indicate their skill level, and receive AI-powered song recommendations with YouTube tutorial links.

---

## Technical Stack

### Frontend
- **Framework**: React 18+ with TypeScript
- **Styling**: Tailwind CSS
- **Build Tool**: Vite (recommended for modern React + TS setup)
- **HTTP Client**: Axios or Fetch API

### Backend
- **Framework**: Python 3.10+ with Flask
- **AI Service**: Anthropic Claude API
- **CORS**: Flask-CORS for cross-origin requests
- **Environment Variables**: python-dotenv

### Deployment
- **Containerization**: Docker with docker-compose
- **Architecture**: Stateless (no database, no session persistence)

---

## Features & Functionality

### User Interface Components

1. **Chord Selection Panel**
   - Toggle buttons for each chord
   - Available chords: C, D, E, G, A, Em, Am, Dm (8 basic open chords)
   - Visual feedback for selected/unselected state
   - Multi-select capability (user can choose any combination)

2. **Skill Level Selector**
   - Slider or button group with 5 levels:
     - Level 1: Absolute Beginner
     - Level 2: Beginner
     - Level 3: Intermediate
     - Level 4: Advanced
     - Level 5: Expert
   - Clear visual indication of current selection

3. **Submit Button**
   - Triggers API call to backend
   - Loading state while waiting for response
   - Disabled state if no chords selected

4. **Results Display**
   - List of ~5 song recommendations
   - For each song:
     - Song title and artist
     - Brief description of why it matches (difficulty, chords used)
     - 1-2 YouTube tutorial links with clickable titles
     - YouTube thumbnails (extracted from video URLs)
   - Error handling display if API fails

### Backend API

**Endpoint**: `POST /api/find-songs`

**Request Body**:
```json
{
  "chords": ["C", "G", "Am", "F"],
  "skillLevel": 2
}
```

**Response**:
```json
{
  "songs": [
    {
      "title": "Knockin' on Heaven's Door",
      "artist": "Bob Dylan",
      "description": "Perfect beginner song using G, D, Am, and C chords with simple strumming pattern",
      "tutorials": [
        {
          "title": "Easy Beginner Tutorial",
          "url": "https://youtube.com/watch?v=...",
          "thumbnail": "https://img.youtube.com/vi/.../maxresdefault.jpg"
        }
      ]
    }
  ]
}
```

**AI Prompt Strategy**:
The backend will construct a prompt for Claude that includes:
- List of chords the user knows
- Skill level description
- Request for 5 song recommendations
- Request for 1-2 YouTube tutorial URLs per song
- Instructions to return structured data (preferably JSON)

---

## Project File Structure

```
chord_match/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ChordSelector.tsx      # Chord toggle buttons
│   │   │   ├── SkillLevelSlider.tsx   # Skill level selector
│   │   │   ├── SearchForm.tsx         # Main form container
│   │   │   └── SongResults.tsx        # Results display
│   │   ├── types/
│   │   │   └── index.ts               # TypeScript interfaces
│   │   ├── services/
│   │   │   └── api.ts                 # API client for backend
│   │   ├── App.tsx                    # Main app component
│   │   ├── main.tsx                   # Entry point
│   │   └── index.css                  # Tailwind imports
│   ├── public/
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── Dockerfile
├── backend/
│   ├── app.py                         # Flask app entry point
│   ├── routes/
│   │   └── songs.py                   # Song search endpoint
│   ├── services/
│   │   └── claude_service.py          # Claude API integration
│   ├── requirements.txt
│   ├── .env.example
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

---

## Data Models (TypeScript Interfaces)

```typescript
// Frontend types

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
  skillLevel: number; // 1-5
}

export interface SearchResponse {
  songs: Song[];
}

export const AVAILABLE_CHORDS = [
  'C', 'D', 'E', 'G', 'A', 'Em', 'Am', 'Dm'
] as const;

export const SKILL_LEVELS = [
  { value: 1, label: 'Absolute Beginner' },
  { value: 2, label: 'Beginner' },
  { value: 3, label: 'Intermediate' },
  { value: 4, label: 'Advanced' },
  { value: 5, label: 'Expert' }
] as const;
```

---

## Environment Variables

### Backend (.env)
```
ANTHROPIC_API_KEY=your_claude_api_key_here
FLASK_ENV=development
CORS_ORIGINS=http://localhost:5173
```

### Frontend (.env)
```
VITE_API_BASE_URL=http://localhost:5000
```

---

## API Integration Details

### Anthropic Claude API

**Model**: claude-3-5-sonnet-20241022 (good balance of quality and cost)

**Sample Prompt Template**:
```
You are a guitar instructor helping students find songs to learn.

The student knows these chords: {chords}
Their skill level is: {skill_level_description}

Please recommend exactly 5 songs that:
1. Use ONLY the chords they know (or a subset of them)
2. Match their skill level appropriately
3. Are popular/well-known songs with good tutorials available

For each song, provide:
- Song title and artist
- Brief description of why it's a good match (difficulty, strumming pattern, chord progression)
- 1-2 YouTube tutorial URLs that are beginner-friendly

Return your response as a JSON array with this structure:
[
  {
    "title": "Song Title",
    "artist": "Artist Name",
    "description": "Why this song is good...",
    "tutorials": [
      {
        "title": "Tutorial title",
        "url": "https://youtube.com/watch?v=..."
      }
    ]
  }
]
```

**Thumbnail Extraction**:
YouTube thumbnails follow this pattern:
- `https://img.youtube.com/vi/{VIDEO_ID}/maxresdefault.jpg`
- Extract VIDEO_ID from URLs like `https://youtube.com/watch?v={VIDEO_ID}`

---

## User Experience Flow

1. User lands on homepage
2. User selects multiple chords by clicking toggle buttons (visual feedback shows selected state)
3. User adjusts skill level slider (1-5)
4. User clicks "Find Songs" button
5. Loading spinner appears
6. Backend calls Claude API with structured prompt
7. Claude returns song recommendations with YouTube links
8. Backend parses response and adds thumbnail URLs
9. Frontend displays results in a clean card layout
10. User clicks on YouTube links to watch tutorials

---

## Deployment Strategy (Docker)

### docker-compose.yml setup
- Frontend container (Node/Vite dev server or Nginx for production)
- Backend container (Python/Flask)
- Environment variable management
- Port mapping: Frontend on :3000, Backend on :5000

### Production Considerations
- Build optimized React bundle for production
- Use Nginx to serve static frontend files
- Configure proper CORS settings
- Secure API key storage (never commit .env)
- Health check endpoints

---

## Development Setup Instructions

### Prerequisites
- Node.js 18+ and npm/yarn
- Python 3.10+
- Docker and Docker Compose
- Anthropic API key (get from console.anthropic.com)

### Local Development (without Docker)

**Backend**:
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY
python app.py
```

**Frontend**:
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

### Docker Development

```bash
# From project root
docker-compose up --build
```

Access app at http://localhost:3000

---

## Testing Considerations

### Frontend Testing
- Unit tests for components (Jest + React Testing Library)
- Test chord selection state management
- Test API integration with mocked responses

### Backend Testing
- Unit tests for Claude prompt construction
- Integration tests for /api/find-songs endpoint
- Mock Claude API responses to avoid costs during testing

---

## Future Enhancements (Out of Scope for MVP)

- User accounts and saved search history
- Favorites/bookmarks for songs
- More chords (barre chords, 7ths, suspended, etc.)
- Filtering by genre or artist
- Community ratings for tutorial quality
- Mobile app version
- Offline mode with cached results
- Custom chord progression builder
- Integration with Spotify/Apple Music for listening

---

## Cost Estimates

### Anthropic Claude API
- Model: claude-3-5-sonnet-20241022
- Cost: ~$3 per million input tokens, ~$15 per million output tokens
- Estimated cost per search: $0.01-0.05 depending on response length
- 100 searches/day = ~$1-5/day

### Hosting (if deployed)
- Frontend (Vercel/Netlify): Free tier sufficient
- Backend (Render/Railway): Free tier or ~$5-7/month
- Docker deployment (DigitalOcean/AWS): ~$5-10/month

---

## Security Considerations

1. **API Key Protection**
   - Never expose Anthropic API key in frontend
   - Use environment variables
   - Add .env to .gitignore

2. **CORS Configuration**
   - Whitelist only necessary origins
   - Don't use wildcard (*) in production

3. **Rate Limiting**
   - Implement basic rate limiting on backend to prevent abuse
   - Consider request throttling

4. **Input Validation**
   - Validate chord names match allowed list
   - Validate skill level is 1-5
   - Sanitize any user input before sending to Claude

---

## Success Metrics

- User can select chords and get results in <5 seconds
- Claude returns relevant songs 90%+ of the time
- YouTube links are valid and working
- Responsive design works on mobile and desktop
- No errors on valid inputs

---

## License & Credits

MIT License (or your choice)

Built with:
- React + TypeScript
- Tailwind CSS
- Python Flask
- Anthropic Claude AI

---

## Contact & Support

GitHub: [Your GitHub URL]
Issues: [Your Issues URL]

---

## Appendix: Complete Dependency Lists

### Frontend (package.json)
```json
{
  "name": "chord-match-frontend",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "axios": "^1.6.0"
  },
  "devDependencies": {
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "@vitejs/plugin-react": "^4.2.0",
    "autoprefixer": "^10.4.16",
    "postcss": "^8.4.32",
    "tailwindcss": "^3.4.0",
    "typescript": "^5.3.0",
    "vite": "^5.0.0"
  }
}
```

### Backend (requirements.txt)
```
Flask==3.0.0
flask-cors==4.0.0
anthropic==0.18.0
python-dotenv==1.0.0
requests==2.31.0
```

---

**End of Specification Document**

This document should serve as a complete blueprint for implementing the Chord Match application. Use this as a prompt to generate step-by-step implementation instructions.
