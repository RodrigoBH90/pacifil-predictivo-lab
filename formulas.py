import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import init_db
from routers import formulas, resinas, laboratorio, simulaciones, importador, extrusiones

app = FastAPI(title="Pacifil Predictivo Lab", version="1.0.0")

# Allow Vercel frontend + localhost for dev
ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://localhost:3000",
    os.environ.get("FRONTEND_URL", ""),
]
# Also allow all vercel.app subdomains
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],   # Simplificado para deploy inicial — podés restringir después
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup():
    init_db()

app.include_router(formulas.router, prefix="/api/formulas", tags=["Fórmulas"])
app.include_router(resinas.router, prefix="/api/resinas", tags=["Resinas"])
app.include_router(laboratorio.router, prefix="/api/laboratorio", tags=["Laboratorio"])
app.include_router(simulaciones.router, prefix="/api/simulaciones", tags=["Simulaciones"])
app.include_router(importador.router, prefix="/api/importador", tags=["Importador"])
app.include_router(extrusiones.router, prefix="/api/extrusiones", tags=["Extrusiones"])

@app.get("/api/health")
def health():
    return {"status": "ok", "app": "Pacifil Predictivo Lab"}
