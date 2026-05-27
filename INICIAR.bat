from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List
from database import get_db
import json

router = APIRouter()

class FormulaBase(BaseModel):
    codigo_formula: Optional[str] = None
    codigo_muestra: Optional[str] = None
    descripcion: Optional[str] = None
    producto: Optional[str] = None
    maquina: Optional[str] = None
    marca: Optional[str] = "Pacifil"
    medida: Optional[str] = None
    largo_m: Optional[float] = None
    espesor_nominal_um: Optional[float] = None
    espesor_real_um: Optional[float] = None
    color: Optional[str] = None
    cliente: Optional[str] = None
    mercado: Optional[str] = None
    fecha_produccion: Optional[str] = None
    turno: Optional[str] = None
    horario: Optional[str] = None
    responsable: Optional[str] = None
    nro_bobina: Optional[str] = None
    extrusora: Optional[str] = None
    estado: Optional[str] = "En prueba"
    observaciones: Optional[str] = None

class ComponenteInput(BaseModel):
    material_nombre: str
    fabricante: Optional[str] = None
    lote: Optional[str] = None
    resin_id: Optional[int] = None
    capa_interna: float = 0
    capa_b: float = 0
    capa_c: float = 0
    capa_d: float = 0
    capa_externa: float = 0
    costo_kg: Optional[float] = None
    funcion_tecnica: Optional[str] = None

class FormulaCreate(FormulaBase):
    componentes: Optional[List[ComponenteInput]] = []
    estructura_capas: Optional[List[float]] = [20, 20, 20, 20, 20]

def row_to_dict(row):
    return dict(row) if row else None

def rows_to_list(rows):
    return [dict(r) for r in rows]

@router.get("/")
def listar_formulas():
    conn = get_db()
    rows = conn.execute("""
        SELECT f.*, 
          (SELECT COUNT(*) FROM formula_componentes WHERE formula_id=f.id) as n_componentes,
          (SELECT COUNT(*) FROM ensayos WHERE formula_id=f.id) as n_ensayos
        FROM formulas f ORDER BY f.created_at DESC
    """).fetchall()
    conn.close()
    return rows_to_list(rows)

@router.get("/{formula_id}")
def obtener_formula(formula_id: int):
    conn = get_db()
    f = conn.execute("SELECT * FROM formulas WHERE id=?", (formula_id,)).fetchone()
    if not f:
        raise HTTPException(404, "Fórmula no encontrada")
    formula = row_to_dict(f)
    formula["componentes"] = rows_to_list(conn.execute(
        "SELECT * FROM formula_componentes WHERE formula_id=?", (formula_id,)).fetchall())
    formula["capas"] = rows_to_list(conn.execute(
        "SELECT * FROM formula_capas WHERE formula_id=? ORDER BY orden", (formula_id,)).fetchall())
    formula["ensayos"] = rows_to_list(conn.execute(
        "SELECT * FROM ensayos WHERE formula_id=? ORDER BY tipo_ensayo, direccion", (formula_id,)).fetchall())
    formula["extrusion"] = row_to_dict(conn.execute(
        "SELECT * FROM extrusiones WHERE formula_id=?", (formula_id,)).fetchone())
    conn.close()
    return formula

@router.post("/")
def crear_formula(data: FormulaCreate):
    conn = get_db()
    c = conn.cursor()
    c.execute("""INSERT INTO formulas
        (codigo_formula,codigo_muestra,descripcion,producto,maquina,marca,medida,
         largo_m,espesor_nominal_um,espesor_real_um,color,cliente,mercado,
         fecha_produccion,turno,horario,responsable,nro_bobina,extrusora,estado,observaciones)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)""",
        (data.codigo_formula,data.codigo_muestra,data.descripcion,data.producto,
         data.maquina,data.marca,data.medida,data.largo_m,data.espesor_nominal_um,
         data.espesor_real_um,data.color,data.cliente,data.mercado,data.fecha_produccion,
         data.turno,data.horario,data.responsable,data.nro_bobina,data.extrusora,
         data.estado,data.observaciones))
    fid = c.lastrowid

    nombres_capas = ["Interna","B","C Medio","D","Externa"]
    estructura = data.estructura_capas or [20,20,20,20,20]
    capa_ids = []
    for i, nombre in enumerate(nombres_capas):
        c.execute("""INSERT INTO formula_capas
            (formula_id,nombre_capa,posicion,orden,porcentaje_estructura,espesor_estimado_um)
            VALUES (?,?,?,?,?,?)""",
            (fid, nombre, nombre.lower(), i+1, estructura[i],
             (data.espesor_nominal_um or 0) * estructura[i] / 100))
        capa_ids.append(c.lastrowid)

    cap_fields = ["capa_interna","capa_b","capa_c","capa_d","capa_externa"]
    for comp in (data.componentes or []):
        total = sum(getattr(comp, f) for f in cap_fields)
        prom_total = sum(
            getattr(comp, cap_fields[i]) * (estructura[i]/100)
            for i in range(5)
        )
        for i, campo in enumerate(cap_fields):
            pct = getattr(comp, campo)
            if pct > 0:
                c.execute("""INSERT INTO formula_componentes
                    (formula_id,capa_id,resin_id,material_nombre,fabricante,lote,
                     porcentaje_capa,porcentaje_total,costo_kg,funcion_tecnica)
                    VALUES (?,?,?,?,?,?,?,?,?,?)""",
                    (fid, capa_ids[i], comp.resin_id, comp.material_nombre,
                     comp.fabricante, comp.lote, pct, prom_total,
                     comp.costo_kg, comp.funcion_tecnica))

    conn.commit()
    conn.close()
    return {"id": fid, "mensaje": "Fórmula creada"}

@router.put("/{formula_id}")
def actualizar_formula(formula_id: int, data: FormulaBase):
    conn = get_db()
    conn.execute("""UPDATE formulas SET
        codigo_formula=?,codigo_muestra=?,descripcion=?,producto=?,maquina=?,
        marca=?,medida=?,largo_m=?,espesor_nominal_um=?,espesor_real_um=?,
        color=?,cliente=?,mercado=?,fecha_produccion=?,turno=?,horario=?,
        responsable=?,nro_bobina=?,extrusora=?,estado=?,observaciones=?,
        updated_at=CURRENT_TIMESTAMP WHERE id=?""",
        (data.codigo_formula,data.codigo_muestra,data.descripcion,data.producto,
         data.maquina,data.marca,data.medida,data.largo_m,data.espesor_nominal_um,
         data.espesor_real_um,data.color,data.cliente,data.mercado,data.fecha_produccion,
         data.turno,data.horario,data.responsable,data.nro_bobina,data.extrusora,
         data.estado,data.observaciones,formula_id))
    conn.commit()
    conn.close()
    return {"mensaje": "Actualizada"}

@router.delete("/{formula_id}")
def eliminar_formula(formula_id: int):
    conn = get_db()
    conn.execute("DELETE FROM formulas WHERE id=?", (formula_id,))
    conn.commit()
    conn.close()
    return {"mensaje": "Eliminada"}

@router.post("/{formula_id}/favorito")
def toggle_favorito(formula_id: int):
    conn = get_db()
    f = conn.execute("SELECT es_favorita FROM formulas WHERE id=?", (formula_id,)).fetchone()
    if not f:
        raise HTTPException(404)
    nuevo = 0 if f["es_favorita"] else 1
    conn.execute("UPDATE formulas SET es_favorita=? WHERE id=?", (nuevo, formula_id))
    conn.commit()
    conn.close()
    return {"es_favorita": bool(nuevo)}

@router.post("/{formula_id}/duplicar")
def duplicar_formula(formula_id: int):
    conn = get_db()
    f = conn.execute("SELECT * FROM formulas WHERE id=?", (formula_id,)).fetchone()
    if not f:
        raise HTTPException(404)
    c = conn.cursor()
    nuevo_codigo = (f["codigo_formula"] or "") + "-COPIA"
    c.execute("""INSERT INTO formulas
        (codigo_formula,codigo_muestra,descripcion,producto,maquina,marca,medida,
         largo_m,espesor_nominal_um,espesor_real_um,color,cliente,mercado,
         fecha_produccion,turno,horario,responsable,nro_bobina,extrusora,estado,observaciones)
        SELECT ?,codigo_muestra,descripcion,producto,maquina,marca,medida,
         largo_m,espesor_nominal_um,espesor_real_um,color,cliente,mercado,
         fecha_produccion,turno,horario,responsable,nro_bobina,extrusora,'En prueba',observaciones
        FROM formulas WHERE id=?""", (nuevo_codigo, formula_id))
    nuevo_id = c.lastrowid
    capas = conn.execute("SELECT * FROM formula_capas WHERE formula_id=?", (formula_id,)).fetchall()
    for capa in capas:
        c.execute("""INSERT INTO formula_capas
            (formula_id,nombre_capa,posicion,orden,porcentaje_estructura,espesor_estimado_um,funcion,color)
            VALUES (?,?,?,?,?,?,?,?)""",
            (nuevo_id,capa["nombre_capa"],capa["posicion"],capa["orden"],
             capa["porcentaje_estructura"],capa["espesor_estimado_um"],capa["funcion"],capa["color"]))
        nueva_capa_id = c.lastrowid
        comps = conn.execute("SELECT * FROM formula_componentes WHERE capa_id=?", (capa["id"],)).fetchall()
        for comp in comps:
            c.execute("""INSERT INTO formula_componentes
                (formula_id,capa_id,resin_id,material_nombre,fabricante,lote,
                 porcentaje_capa,porcentaje_total,costo_kg,funcion_tecnica)
                VALUES (?,?,?,?,?,?,?,?,?,?)""",
                (nuevo_id,nueva_capa_id,comp["resin_id"],comp["material_nombre"],
                 comp["fabricante"],comp["lote"],comp["porcentaje_capa"],
                 comp["porcentaje_total"],comp["costo_kg"],comp["funcion_tecnica"]))
    conn.commit()
    conn.close()
    return {"id": nuevo_id, "codigo": nuevo_codigo}
