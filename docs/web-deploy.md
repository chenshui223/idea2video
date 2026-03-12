# Web Deployment (Vercel + Worker)

## Overview
- Vercel hosts the frontend only.
- A separate backend + worker runs on a machine with ffmpeg and Redis.

## Backend Setup
1. Install Python deps:
   - `pip install -r python_web/apps/backend/requirements.txt`
2. Copy `apps/backend/.env.example` to `apps/backend/.env` and fill in the real values:
   - `JWT_SECRET`
   - `ADMIN_EMAIL`
   - `ADMIN_PASSWORD`
   - `DATABASE_URL`
   - `REDIS_URL`
   - `APIYI_API_KEY` (optional for vision analysis)
3. Run backend:
   - `cd python_web/apps/backend`
   - `uvicorn app.main:app --host 0.0.0.0 --port 8000`

## Worker Setup
1. Install ffmpeg on the worker host.
2. Ensure Redis is running.
3. Run worker:
   - `python python_web/apps/worker/worker.py`

## Frontend (Vercel)
1. In `python_web/apps/web`, install deps and deploy to Vercel.
2. Copy `apps/web/.env.example` to `apps/web/.env.local`, then set `NEXT_PUBLIC_API_BASE_URL` to the backend URL.
3. The frontend uses token-based auth via `/api/auth/login`.

## Notes
- Output files are stored under `storage/<job_id>/outputs/`.
- API serves output files at `/api/jobs/{id}/files/{filename}`.
