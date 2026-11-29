# LiveScore – Local Tournament Scoreboard (Topic 13)

A full-stack MERN + Socket.IO scoreboard web application for college and street tournaments (**cricket**, **kabaddi**, and **football**) where organisers create tournaments and teams, admins approve tournaments, scorers broadcast live score updates, and viewers follow matches and auto-generated points tables in real time.

## Tech Stack
- **Backend**: Node.js, Express, Mongoose (MongoDB), dotenv, bcrypt, jsonwebtoken (Access + Refresh tokens), Socket.IO, CORS
- **Frontend**: React 18 (Vite), `react-router-dom`, Context API, Fetch API, `socket.io-client`

## Folder Structure (MVC Backend + React Frontend)
```text
livescore-mern/
├── backend/
│   ├── config/db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── matchController.js
│   │   ├── teamController.js
│   │   └── tournamentController.js
│   ├── middleware/
│   │   ├── authMiddleware.js      # JWT protect + RBAC authorize(...roles)
│   │   └── errorMiddleware.js     # Centralised error handler
│   ├── models/
│   │   ├── User.js
│   │   ├── Tournament.js
│   │   ├── Team.js
│   │   └── Match.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── matchRoutes.js
│   │   ├── teamRoutes.js
│   │   └── tournamentRoutes.js
│   ├── socket/socketHandler.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/AuthContext.jsx
│   │   ├── pages/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── docs/
│   └── ER_Diagram.png
├── postman/
│   └── LiveScore.postman_collection.json
└── .gitignore
```

## Setup Steps (Windows PowerShell)

### 1. Prerequisites
- Install **Node.js (v18+)** and **MongoDB Community Server** (running locally on `mongodb://127.0.0.1:27017`).

### 2. Backend Setup
Open PowerShell in the `backend` folder:
```powershell
cd backend
npm install
Copy-Item .env.example .env
```
Edit `backend\.env` and set strong random strings for `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`. Then start the server:
```powershell
npm run dev
```
The API and Socket.IO server will run on `http://localhost:5000`.

### 3. Frontend Setup
Open a second PowerShell window in the `frontend` folder:
```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```
Open `http://localhost:5173` in your browser.

## Environment Variables

### `backend/.env`
| Variable | Description | Default |
|---|---|---|
| `PORT` | Express server port | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/livescore_db` |
| `JWT_ACCESS_SECRET` | Secret for signing short-lived access tokens | *(required)* |
| `JWT_REFRESH_SECRET` | Secret for signing refresh tokens | *(required)* |
| `JWT_ACCESS_EXPIRES_IN` | Access token lifetime | `15m` |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token lifetime | `7d` |
| `CLIENT_URL` | Frontend origin for CORS & Socket.IO | `http://localhost:5173` |

## API Documentation

| Method | Endpoint | Access / Role | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register user (`viewer`, `organiser`, `scorer`, `admin`) |
| `POST` | `/api/auth/login` | Public | Login and receive access + refresh JWTs |
| `POST` | `/api/auth/refresh` | Public | Rotate refresh token and issue new access token |
| `POST` | `/api/auth/logout` | Protected | Revoke stored refresh token |
| `GET` | `/api/auth/me` | Protected | Get logged-in user profile |
| `GET` | `/api/tournaments` | Public | List approved/completed tournaments (`?sport=`) |
| `GET` | `/api/tournaments/my` | Organiser / Admin | List tournaments created by current user |
| `GET` | `/api/tournaments/admin/all` | Admin | List all tournaments (including pending) |
| `POST` | `/api/tournaments` | Organiser / Admin | Create a tournament |
| `PATCH` | `/api/tournaments/:id/approve` | Admin | Approve, reject, or complete a tournament |
| `GET` | `/api/tournaments/:id/points-table` | Public | **Auto-generated points table** via MongoDB aggregation |
| `POST` | `/api/teams` | Organiser / Admin | Add a team to a tournament |
| `GET` | `/api/teams?tournamentId=` | Public | List teams in a tournament |
| `GET` | `/api/teams/:id` | Public | Team details & match history |
| `POST` | `/api/matches` | Organiser / Admin | Schedule a match |
| `GET` | `/api/matches` | Public | List matches (`?tournamentId=&status=`) |
| `GET` | `/api/matches/:id` | Public | Single match scoreboard details |
| `PATCH` | `/api/matches/:id/score` | Scorer / Admin | Update score/status and emit live Socket.IO event |

## Database Schema & ER Diagram
See `docs/ER_Diagram.png` for the full entity-relationship diagram covering `User`, `Tournament`, `Team`, and `Match`, including indexes (`email`, `{ status, sport }`, `{ tournament, name }`, `{ tournament, status }`, `{ scheduledAt: -1 }`).

## Postman Collection
Import `postman/LiveScore.postman_collection.json` into Postman to test all endpoints.
