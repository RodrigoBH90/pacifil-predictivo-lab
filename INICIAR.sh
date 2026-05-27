from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List
from database import get_db

router = APIRouter()

class ExtrusionCapaInput(BaseModel):
    nombre_capa: str
    vel_prog_rosca: Optional[str] = None
    vel_actual_rpm: Optional[float] = None
    amperagem: Optional[float] = None
    pressao_fusao_mpa: Optional[float] = None
    temperatura_c: Optional[float] = None

class ExtrusionInput(BaseModel):
    formula_id: int
    maquina: Optional[str] = None
    extrusora: Optional[str] = None
    produccion_kg_h: Optional[float] = None
    anel_ar: Optional[str] = None
    ibc_exaustor: Optional[str] = None
    ibc_fan: Optional[str] = None
    wind_adjust: Optional[str] = None
    largura_m: Optional[float] = None
    comprimento_m: Optional[float] = None
    peso_kg: Optional[float] = None
    cor: Optional[str] = None
    observaciones: Optional[str] = None
    capas: Optional[List[ExtrusionCapaInput]] = []

def rows_to_list(rows):
    return [dict(r) for r in rows]

@router.get("/{formula_id}")
def obtener_extrusion(formula_id: int):
    conn = get_db()
    e = conn.execute("SELECT * FROM extrusiones WHERE formula_id=?", (formula_id,)).fetchone()
    if not e:
        conn.close()
        return None
    result = dict(e)
    result["capas"] = rows_to_list(conn.execute(
        "SELECT * FROM extrusion_capas WHERE extrusion_id=?", (e["id"],)).fetchall())
    conn.close()
    return result

@router.post("/")
def guardar_extrusion(data: ExtrusionInput):
    conn = get_db()
    c = conn.cursor()
    # Eliminar extrusión existente
    existing = conn.execute("SELECT id FROM extrusiones WHERE formula_id=?", (data.formula_id,)).fetchone()
    if existing:
        conn.execute("DELETE FROM extrusion_capas WHERE extrusion_id=?", (existing["id"],))
        conn.execute("DELETE FROM extrusiones WHERE id=?", (existing["id"],))

    c.execute("""INSERT INTO extrusiones
        (formula_id,maquina,extrusora,produccion_kg_h,anel_ar,ibc_exaustor,ibc_fan,
         wind_adjust,largura_m,comprimento_m,peso_kg,cor,observaciones)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)""",
        (data.formula_id,data.maquina,data.extrusora,data.produccion_kg_h,
         data.anel_ar,data.ibc_exaustor,data.ibc_fan,data.wind_adjust,
         data.largura_m,data.comprimento_m,data.peso_kg,data.cor,data.observaciones))
    eid = c.lastrowid

    for capa in (data.capas or []):
        c.execute("""INSERT INTO extrusion_capas
            (extrusion_id,nombre_capa,vel_prog_rosca,vel_actual_rpm,amperagem,
             pressao_fusao_mpa,temperatura_c)
            VALUES (?,?,?,?,?,?,?)""",
            (eid,capa.nombre_capa,capa.vel_prog_rosca,capa.vel_actual_rpm,
             capa.amperagem,capa.pressao_fusao_mpa,capa.temperatura_c))

    conn.commit()
    conn.close()
    return {"id": eid}
