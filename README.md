from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List
from database import get_db

router = APIRouter()

class EnsayoInput(BaseModel):
    formula_id: int
    tipo_ensayo: str
    propiedad: str
    norma: Optional[str] = None
    unidad: Optional[str] = None
    direccion: Optional[str] = "--"
    valor_promedio: Optional[float] = None
    valor_minimo: Optional[float] = None
    valor_maximo: Optional[float] = None
    valor_texto: Optional[str] = None
    flag_no_rompeu: Optional[bool] = False
    fecha_ensayo: Optional[str] = None
    analista: Optional[str] = None
    solicitante: Optional[str] = None
    estado: Optional[str] = "válido"
    observaciones: Optional[str] = None

def rows_to_list(rows):
    return [dict(r) for r in rows]

@router.get("/{formula_id}")
def ensayos_formula(formula_id: int):
    conn = get_db()
    rows = conn.execute(
        "SELECT * FROM ensayos WHERE formula_id=? ORDER BY tipo_ensayo, propiedad, direccion",
        (formula_id,)).fetchall()
    conn.close()
    return rows_to_list(rows)

@router.get("/")
def todos_ensayos(formula_id: Optional[int] = None, tipo: Optional[str] = None):
    conn = get_db()
    q = "SELECT e.*, f.codigo_formula, f.descripcion FROM ensayos e JOIN formulas f ON e.formula_id=f.id WHERE 1=1"
    params = []
    if formula_id:
        q += " AND e.formula_id=?"
        params.append(formula_id)
    if tipo:
        q += " AND e.tipo_ensayo=?"
        params.append(tipo)
    q += " ORDER BY e.tipo_ensayo, e.propiedad, e.direccion"
    rows = conn.execute(q, params).fetchall()
    conn.close()
    return rows_to_list(rows)

@router.post("/")
def crear_ensayo(data: EnsayoInput):
    conn = get_db()
    c = conn.cursor()
    c.execute("""INSERT INTO ensayos
        (formula_id,tipo_ensayo,propiedad,norma,unidad,direccion,
         valor_promedio,valor_minimo,valor_maximo,valor_texto,flag_no_rompeu,
         fecha_ensayo,analista,solicitante,estado,observaciones)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)""",
        (data.formula_id,data.tipo_ensayo,data.propiedad,data.norma,data.unidad,
         data.direccion,data.valor_promedio,data.valor_minimo,data.valor_maximo,
         data.valor_texto,int(data.flag_no_rompeu or False),data.fecha_ensayo,
         data.analista,data.solicitante,data.estado,data.observaciones))
    eid = c.lastrowid
    conn.commit()
    conn.close()
    return {"id": eid}

@router.post("/lote")
def crear_ensayos_lote(ensayos: List[EnsayoInput]):
    conn = get_db()
    c = conn.cursor()
    ids = []
    for data in ensayos:
        c.execute("""INSERT INTO ensayos
            (formula_id,tipo_ensayo,propiedad,norma,unidad,direccion,
             valor_promedio,valor_minimo,valor_maximo,valor_texto,flag_no_rompeu,
             fecha_ensayo,analista,solicitante,estado,observaciones)
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)""",
            (data.formula_id,data.tipo_ensayo,data.propiedad,data.norma,data.unidad,
             data.direccion,data.valor_promedio,data.valor_minimo,data.valor_maximo,
             data.valor_texto,int(data.flag_no_rompeu or False),data.fecha_ensayo,
             data.analista,data.solicitante,data.estado,data.observaciones))
        ids.append(c.lastrowid)
    conn.commit()
    conn.close()
    return {"ids": ids, "total": len(ids)}

@router.delete("/{ensayo_id}")
def eliminar_ensayo(ensayo_id: int):
    conn = get_db()
    conn.execute("DELETE FROM ensayos WHERE id=?", (ensayo_id,))
    conn.commit()
    conn.close()
    return {"mensaje": "Eliminado"}
