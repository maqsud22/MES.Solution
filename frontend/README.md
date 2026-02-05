# MES Frontend (Vite + React + TypeScript)

Production-ready admin dashboard for MES operations.

## Tech stack
- React 18 + TypeScript + Vite
- TailwindCSS
- React Router
- React Hook Form + Zod
- Axios
- TanStack Query (React Query)
- Sonner (toast notifications)
- Headless UI (Modal)

## Getting started

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open http://localhost:5173

## Environment variables

| Variable | Description |
| --- | --- |
| `VITE_API_BASE_URL` | Backend base URL, e.g. `http://localhost:5091` |

## Notes
- JWT token is stored in `localStorage` and used by the Axios interceptor.
- `401` responses automatically log the user out and redirect to `/login`.
