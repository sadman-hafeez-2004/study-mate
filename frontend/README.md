# StudyMate — Frontend (Web)

React + Vite desktop-first web app.

## Setup

```bash
cd frontend
npm install
npm run dev
```

Web app runs on http://localhost:5173

Make sure the backend is running on port 5000 first.

## Build for production

```bash
npm run build
# dist/ folder is ready to deploy
```

## Free Deployment — Vercel

1. Push to GitHub
2. Import project on vercel.com
3. Root directory: `frontend`
4. Framework: Vite
5. Build command: `npm run build`
6. Output directory: `dist`
7. Add env variable: `VITE_API_URL=https://your-backend.onrender.com/api`

## Pages

| Route | Page |
|-------|------|
| /auth | Login / Register |
| / | Dashboard |
| /focus | Pomodoro Timer |
| /topics | Topic Manager |
| /notes | Smart Notes |
| /planner | Day Planner |
| /tracker | 100h / 10,000h Tracker |
| /revisions | Spaced Repetition |
| /settings | App Settings |
