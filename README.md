# Audyogh

Industrial real estate marketplace — audyogh.com

- `frontend/` — Next.js 14 site (deploy on Vercel, root directory `frontend`)
- `backend/` — Express + MongoDB API (S3 uploads, JWT auth)

## Environment

Frontend (`frontend/.env.local` or Vercel project settings):
```
NEXT_PUBLIC_BASE_URL=https://indlay-backend.creitlab.com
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
