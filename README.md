# Audyogh

Industrial real estate marketplace — audyogh.com

Deployed as one Vercel project with two services (see `vercel.json`):

- `frontend/` — Next.js 14 site, public at `/*`
- `backend/` — Express + MongoDB API, public at `/api/*` (S3 uploads, JWT auth)

Run both locally with `vercel dev` from the repo root.

## Environment

Frontend (`frontend/.env.local` or Vercel project settings):
```
NEXT_PUBLIC_BASE_URL=   # leave unset on Vercel: browser calls same-origin /api
NEXT_PUBLIC_GOOGLE_MAP_API_KEY=
NEXT_PUBLIC_HOTJAR_ID=
NEXT_PUBLIC_HOTJAR_JSV=
```

Backend (`backend/.env`, never commit):
```
SECRET_KEY=
MONGO_DB_URI=
PORT=8001
S3_ID_KEY=
S3_SECRET_ACCESS_KEY=
S3_BUCKET_NAME=
S3_REGION=ap-south-1
```
