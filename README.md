# Elephant in the Boardroom — Task & Issue Management System

Production-style, full stack task management application for the Machine Round assessment. It includes JWT authentication, server-side RBAC, PostgreSQL persistence via Prisma, a React dashboard aligned to the provided UI reference, and REST APIs for tasks, users, and dashboard statistics.

## Features

- **Authentication**: Email/password login, bcrypt hashing, JWT sessions, `/api/auth/me`, logout
- **Roles**: `ADMIN` and `MEMBER` with enforcement on every protected endpoint
- **Tasks**: CRUD (admin), status updates (admin + assignee), assignee scoping for members
- **Dashboard**: Live KPI counts and Kanban board from the API (not hardcoded)
- **Search / filter / sort / pagination**: Implemented on `GET /api/tasks`
- **UI**: Login, Dashboard, All Tasks, My Tasks, Task Details, Team Members, Settings
- **UX**: Toasts, loaders, empty/error states, delete confirmation, responsive sidebar

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS, React Router, Redux Toolkit, TanStack Query, Axios, React Hook Form, Zod, Lucide |
| Backend | Node.js, Express, TypeScript, Prisma, PostgreSQL, JWT, bcrypt, Zod |

## Project Structure

```text
task-management-system/
  client/          # React SPA
  server/          # Express API + Prisma
  docker-compose.yml
  .env.example
  README.md
```

## Prerequisites

- Node.js 20+ (22 recommended)
- npm 10+
- PostgreSQL 14+ **or** Docker Desktop (for `docker-compose.yml`)

## Quick Start

### 1. PostgreSQL

**Option A — Docker (recommended)**

```bash
cd task-management-system
docker compose up -d
```

**Option B — Local PostgreSQL**

Create a database (e.g. `task_management`) and note the connection URL.

### 2. Backend

```bash
cd server
cp .env.example .env
# Edit .env: DATABASE_URL, JWT_SECRET (long random string)
npm install
npx prisma migrate deploy
npm run prisma:seed
npm run dev
```

API default: `http://localhost:5000`

### 3. Frontend

```bash
cd client
cp .env.example .env
# VITE_API_URL=http://localhost:5000/api   OR use Vite proxy with "/api"
npm install
npm run dev
```

App default: `http://localhost:5173`

> **Note:** `vite.config.ts` proxies `/api` to port `5000`, so you can set `VITE_API_URL=/api` in `client/.env`.

## Environment Variables

See root `.env.example` and `server/.env.example` / `client/.env.example`.

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret for signing JWTs |
| `JWT_EXPIRES_IN` | Token lifetime (default `7d`) |
| `PORT` | API port (default `5000`) |
| `CLIENT_URL` | CORS origin (default `http://localhost:5173`) |
| `VITE_API_URL` | Frontend API base URL |

## Database

### Migrations

```bash
cd server
npx prisma migrate deploy    # production / CI
npx prisma migrate dev       # local development
```

Initial migration: `server/prisma/migrations/20251216120000_init/`

### Seed

```bash
cd server
npm run prisma:seed
```

### Test Credentials

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@eitb.com` | `Admin@123` |
| Team Member | `alice@eitb.com` | `Member@123` |
| Team Member | `bob@eitb.com` | `Member@123` |
| Team Member | `carol@eitb.com` | `Member@123` |
| Team Member | `david@eitb.com` | `Member@123` |

All members share password `Member@123`.

## API Documentation

Base URL: `http://localhost:5000/api`

All protected routes require header: `Authorization: Bearer <token>`

### Auth

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| POST | `/auth/login` | Public | `{ email, password }` → `{ token, user }` |
| GET | `/auth/me` | Authenticated | Current user |

### Users

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/users` | Admin | Team members + assigned task counts |
| POST | `/users` | Admin | Create team member `{ name, email, password }` |

### Tasks

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/tasks` | Auth | Role-scoped list; query: `search`, `status`, `priority`, `sortBy`, `sortOrder`, `page`, `limit` |
| GET | `/tasks/:id` | Auth | Details; members get **404** for others’ tasks |
| POST | `/tasks` | Admin | Create task |
| PUT | `/tasks/:id` | Admin | Update task |
| DELETE | `/tasks/:id` | Admin | Delete task |
| PATCH | `/tasks/:id/status` | Admin or assignee | `{ status }` |

### Dashboard

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/dashboard/stats` | Auth | `{ total, pending, inProgress, completed, highPriority }` scoped by role |

### Response Shape

```json
{ "success": true, "data": { } }
{ "success": false, "message": "...", "errors": [{ "field": "title", "message": "..." }] }
```

Task list `data`:

```json
{
  "tasks": [],
  "pagination": { "page": 1, "limit": 10, "total": 0, "totalPages": 0 }
}
```

## Authorization Rules (Server)

- **Admin**: All tasks, full CRUD, team list, global dashboard stats
- **Member**: Only assigned tasks, read + status PATCH, scoped dashboard stats
- **Members** cannot create/update/delete task fields other than status
- Invalid/expired JWT → `401`
- Forbidden role → `403`
- Other member’s task by ID → `404` (no data leak)

## NPM Scripts

### Server (`server/`)

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start API with hot reload |
| `npm run build` | Compile TypeScript |
| `npm run start` | Run compiled server |
| `npm run prisma:migrate` | Dev migrations |
| `npm run prisma:seed` | Seed database |

### Client (`client/`)

| Script | Purpose |
| --- | --- |
| `npm run dev` | Vite dev server |
| `npm run build` | Typecheck + production build |
| `npm run preview` | Preview production build |

## Edge Cases Handled

1. Missing task title → `400` validation
2. Assign to non-existent user → `400`
3. Member opens another member’s task ID → `404`
4. Member DELETE task → `403` (admin-only route)
5. Unauthenticated task update → `401`
6. Invalid status/priority → `400`
7. Empty search results → `200` with empty array
8. Invalid page/limit → normalized/clamped in service layer
9. Due date before today on create/update → `400`
10. Frontend API failures → error UI + toasts

## Troubleshooting

| Issue | Fix |
| --- | --- |
| `DATABASE_URL` error | Set `server/.env` and ensure Postgres is running |
| Docker API pipe error | Start Docker Desktop, then `docker compose up -d` |
| CORS errors | Set `CLIENT_URL` to your Vite URL |
| 401 after login | Check `JWT_SECRET` is set; clear `localStorage` and re-login |
| Prisma migrate fails | Verify DB exists and credentials match `DATABASE_URL` |
| Vite build blocked (Windows policy) | Allow `rollup` native binary or run build outside restricted policy |

## License

Assessment submission — internal use for Elephant in the Boardroom machine round.