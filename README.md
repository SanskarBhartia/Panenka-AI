# WC26 Fantasy - 2026 FIFA World Cup

A full-stack fantasy soccer web application for the 2026 FIFA World Cup. Built with React, Vite, Node.js, Express, and SQLite.

![WC26 Fantasy](https://img.shields.io/badge/2026%20FIFA%20World%20Cup-Fantasy-green)

## Features

- 🏆 **2026 FIFA World Cup** - Complete tournament with 48 teams, 12 groups, 104 matches
- 👥 **Group Stage** - Interactive group view with team details and flags
- 📅 **Match Schedule** - Full schedule with venue information and filtering
- 🏅 **Fantasy Draft** - Create/join leagues and draft 15-player teams
- 📊 **My Team** - View roster, ML projections, and league standings
- 💰 **Virtual Wallet** - Simulated wallet system ($10,000 starting balance)
- 🎨 **Modern UI** - Dark mode, glassmorphism, Framer Motion animations
- 📱 **Responsive** - Works on mobile and desktop

## Tech Stack

### Frontend
- React 18 + Vite
- Tailwind CSS (dark mode)
- Framer Motion (animations)
- Zustand (state management)
- React Router DOM

### Backend
- Node.js + Express
- SQLite (sql.js)
- CORS enabled

## Project Structure

```
panenka.ai/
├── backend/
│   ├── server.js          # Express API server
│   ├── worldcup.db       # SQLite database (auto-generated)
│   ├── package.json
│   └── .env             # Environment variables
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── Layout.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Groups.jsx
│   │   │   ├── Draft.jsx
│   │   │   ├── MyTeam.jsx
│   │   │   ├── Schedule.jsx
│   │   │   └── Profile.jsx
│   │   ├── store/
│   │   │   └── index.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── .env             # Environment variables
│   └── index.html
├── README.md
└── .gitignore
```

## Getting Started

### Prerequisites
- Node.js 18+
- npm

### Installation

1. **Install Backend Dependencies**
```bash
cd backend
npm install
```

2. **Install Frontend Dependencies**
```bash
cd frontend
npm install
```

### Running the Application

1. **Start the Backend Server** (Port 3001)
```bash
cd backend
node server.js
```

2. **Start the Frontend** (Port 3000)
```bash
cd frontend
npm run dev
```

3. **Open Browser**
Navigate to `http://localhost:3000`

## Production Deployment

### Environment Variables

#### Backend (.env)
```env
PORT=3001
FRONTEND_URL=http://localhost:3000
NODE_ENV=production
```

#### Frontend (.env)
```env
# Development (uses Vite proxy)
VITE_API_URL=/api

# Production (use your backend URL)
VITE_API_URL=https://your-backend-api.com/api
```

### Option 1: Deploy Backend Separately

1. **Build the frontend:**
```bash
cd frontend
npm run build
```

2. **Deploy the `dist` folder** to any static hosting (Netlify, Vercel, etc.)

3. **Deploy backend** to Heroku, Render, Railway, or any Node.js hosting

4. **Update environment variables** to point to your production URLs

### Option 2: All-in-One Deploy (Express serves frontend)

The backend is configured to serve the frontend in production:

```bash
# Set environment variables
NODE_ENV=production
FRONTEND_URL=https://your-frontend-domain.com

# Build frontend
cd frontend && npm run build

# Start backend (will serve both API and frontend)
cd backend && npm start
```

## API Endpoints

### Groups
- `GET /api/groups` - Get all groups with teams

### Matches
- `GET /api/matches` - Get all matches (optional: ?group=A)
- `GET /api/matches/:id` - Get single match
- `PUT /api/matches/:id` - Update match score
- `POST /api/simulate/:matchId` - Simulate match with random score

### Players
- `GET /api/players` - Get all players (optional: ?team=Argentina&position=FWD)
- `GET /api/players/:id` - Get single player

### Venues
- `GET /api/venues` - Get all venues

### Auth
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/users/:id` - Get user info
- `PUT /api/users/:id/wallet` - Update wallet

### Leagues
- `GET /api/leagues` - Get all leagues
- `POST /api/leagues` - Create league
- `POST /api/leagues/:id/join` - Join league

### Rosters
- `GET /api/rosters/:userId/:leagueId` - Get user roster
- `POST /api/rosters` - Add player to roster
- `DELETE /api/rosters/:id` - Remove player from roster

## Database Schema

- **users** - id, username, email, password, wallet
- **groups** - id, name, team1, team2, team3, team4
- **matches** - id, match_number, group_name, home_team, away_team, date, time, venue, city, home_score, away_score, status
- **players** - id, name, team, position, rating, age
- **venues** - id, name, city, capacity
- **leagues** - id, name, creator_id, max_players
- **league_members** - id, league_id, user_id
- **rosters** - id, user_id, league_id, player_id, position

## Seed Data

The database automatically seeds on first run:
- 12 groups (A-L) with 4 teams each
- 48 group stage matches
- 70+ players from major teams with ratings
- 16 venues

## Demo Credentials

Use any username and password to sign in (demo mode).

## Design

- **Dark Mode Only**: bg #0a0a0a / #1a1a1a
- **Text**: #ffffff / #e5e5e5
- **Accent**: #00ff88 (green)
- **Features**: Gradients, glassmorphism, animations

## Notes

- This is a simulated fantasy experience - no real betting
- Data is stored in SQLite and persists across restarts
- To reset the database, delete `backend/worldcup.db` and restart

## License

MIT

