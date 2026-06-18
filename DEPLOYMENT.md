# Deployment Guide

This guide deploys the system entirely on free tiers:

- **Database + Backend** → [Render](https://render.com) (Blueprint in `render.yaml`)
- **Frontend** → [Vercel](https://vercel.com) (config in `frontend/vercel.json`)
- **Backend image** → [Docker Hub](https://hub.docker.com)

---

## 1. Push to GitHub

```bash
git remote add origin https://github.com/<you>/<repo>.git
git push -u origin main
```

---

## 2. Deploy the backend + database on Render

1. In Render: **New + → Blueprint** and select this repository.
2. Render reads `render.yaml` and provisions:
   - a free **PostgreSQL** instance (`inventory-db`), and
   - the **backend** Docker web service (`inventory-backend`).
3. `DATABASE_URL` is wired automatically from the database. The app rewrites the
   scheme to `postgresql+psycopg://` on startup, so no manual edit is needed.
4. Leave `CORS_ORIGINS` blank for now (defaults to `*`); tighten it in step 4.
5. Wait for the deploy to go green. Your API is at
   `https://inventory-backend-XXXX.onrender.com` — confirm `/health` returns
   `{"status":"healthy"}` and open `/docs`.

> Note: Render free web services sleep after ~15 min idle and cold-start on the
> next request (first call may take ~30–50 s).

---

## 3. Deploy the frontend on Vercel

1. In Vercel: **Add New → Project** and import this repository.
2. Set **Root Directory** to `frontend`. Framework preset: **Vite** (auto-detected).
3. Add an environment variable:
   - `VITE_API_URL` = your Render backend URL (e.g.
     `https://inventory-backend-XXXX.onrender.com`)
4. **Deploy.** The value is baked into the static bundle at build time.

---

## 4. Connect the two

Back in Render, set the backend's `CORS_ORIGINS` env var to your Vercel URL
(e.g. `https://your-app.vercel.app`) and redeploy. This restricts the API to
your frontend origin. If you change the Vercel URL later, update it here too.

---

## 5. Publish the backend image to Docker Hub

```bash
docker build -t <dockerhub-user>/inventory-backend:latest ./backend
docker login
docker push <dockerhub-user>/inventory-backend:latest
```

Image link: `https://hub.docker.com/r/<dockerhub-user>/inventory-backend`

---

## Submission checklist

- [ ] GitHub repository link
- [ ] Docker Hub image link (backend)
- [ ] Live frontend URL (Vercel)
- [ ] Live backend API URL (Render) — verify `/docs` loads
