# StudyMate — Backend API

Node.js + Express REST API for the StudyMate app.

## Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and secrets
npm run dev
```

Server runs on http://localhost:5000

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Create account |
| POST | /api/auth/login | Sign in |
| GET  | /api/auth/me | Get current user |
| POST | /api/auth/refresh | Refresh token |
| POST | /api/auth/logout | Sign out |
| PATCH| /api/auth/settings | Update settings |
| GET  | /api/topics | List topics |
| POST | /api/topics | Create topic |
| PUT  | /api/topics/:id | Update topic |
| PATCH| /api/topics/:id/hours | Add study hours |
| DELETE| /api/topics/:id | Delete topic |
| GET  | /api/sessions | List sessions |
| POST | /api/sessions/start | Start session |
| PATCH| /api/sessions/:id/end | End session |
| GET  | /api/sessions/stats | Session stats |
| GET  | /api/notes | List notes |
| GET  | /api/notes/search?q= | Search notes |
| POST | /api/notes | Create note |
| PUT  | /api/notes/:id | Update note |
| DELETE| /api/notes/:id | Delete note |
| GET  | /api/blocks?date= | Get time blocks |
| POST | /api/blocks | Create block |
| PATCH| /api/blocks/:id/complete | Complete block |
| DELETE| /api/blocks/:id | Delete block |
| GET  | /api/revisions/due | Due revisions |
| GET  | /api/revisions | All revisions |
| POST | /api/revisions/:topicId/schedule | Schedule revision |
| PATCH| /api/revisions/:id/complete | Complete review |
| GET  | /api/stats/dashboard | Dashboard data |
| GET  | /api/stats/heatmap?year= | Activity heatmap |

## Free Deployment — Render.com

1. Push to GitHub
2. New Web Service on render.com
3. Root directory: `backend`
4. Build: `npm install`
5. Start: `node src/index.js`
6. Add environment variables from .env.example
