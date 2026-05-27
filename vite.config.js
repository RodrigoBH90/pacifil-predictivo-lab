# 🚀 Guía de Deploy — Railway + Vercel

## Paso 1 — Subir código a GitHub

1. Creá una cuenta en https://github.com (si no tenés)
2. Creá un **nuevo repositorio** llamado `pacifil-predictivo-lab`
3. Subí todos los archivos de esta carpeta al repositorio

> Si nunca usaste GitHub, podés usar GitHub Desktop: https://desktop.github.com

---

## Paso 2 — Deploy del Backend en Railway

1. Entrá a https://railway.app y hacé clic en **"Start a New Project"**
2. Elegí **"Deploy from GitHub repo"** → seleccioná `pacifil-predictivo-lab`
3. Railway te va a preguntar qué carpeta usar → escribí `backend`
4. Una vez creado, hacé clic en **"Add Service" → "Database" → "PostgreSQL"**
5. Railway conecta automáticamente la base de datos — no necesitás configurar nada
6. En **Settings → Domains**, hacé clic en **"Generate Domain"**
7. Copiá tu URL, va a ser algo como: `pacifil-api-production.up.railway.app`

✅ El backend está listo. Podés verificar entrando a: `https://tu-url.railway.app/api/health`

---

## Paso 3 — Deploy del Frontend en Vercel

1. Entrá a https://vercel.com y hacé clic en **"Add New Project"**
2. Conectá tu repositorio de GitHub `pacifil-predictivo-lab`
3. En **"Root Directory"** escribí: `frontend`
4. En **"Environment Variables"** agregá:
   - **Name:** `VITE_API_URL`
   - **Value:** `https://tu-url.railway.app` ← la URL del paso anterior (sin barra al final)
5. Hacé clic en **"Deploy"**
6. Vercel te da una URL como: `pacifil-predictivo-lab.vercel.app`

✅ ¡El sistema ya está online!

---

## Resumen de URLs

| Servicio | URL |
|----------|-----|
| Frontend (Pacifil App) | `https://pacifil-predictivo-lab.vercel.app` |
| Backend API | `https://pacifil-api-production.up.railway.app` |
| Documentación API | `https://pacifil-api-production.up.railway.app/docs` |

---

## Costo estimado

| Plataforma | Plan | Costo |
|-----------|------|-------|
| Railway | Starter (5 USD/mes de crédito gratis) | **$0** |
| Vercel | Hobby (ilimitado para uso personal) | **$0** |
| **Total** | | **$0/mes** |

Railway consume aproximadamente 0.50–1.00 USD/mes para uso interno liviano.

---

## Para desarrollo local (sin internet)

```bash
# Backend
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
pip install -r requirements.txt
uvicorn main:app --reload --port 8000

# Frontend (en otra terminal)
cd frontend
npm install
npm run dev
```

La app se abre en http://localhost:5173
