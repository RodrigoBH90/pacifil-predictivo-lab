import React, { useState, useEffect } from 'react'
import { formulasAPI, extrusionesAPI } from '../utils/api'
import { PageTopbar, Icons, Alert, Spinner, EmptyState } from '../components/UI'

const CAPAS_EXT = ['Interna', 'B', 'C Medio', 'D', 'Externa']

const emptyExt = {
  maquina: '', extrusora: '', produccion_kg_h: '', anel_ar: '',
  ibc_exaustor: '', ibc_fan: '', wind_adjust: '',
  largura_m: '', comprimento_m: '', peso_kg: '', cor: '', observaciones: ''
}

const emptyCapa = (nombre) => ({
  nombre_capa: nombre, vel_prog_rosca: '', vel_actual_rpm: '',
  amperagem: '', pressao_fusao_mpa: '', temperatura_c: ''
})

export default function Extrusiones() {
  const [formulas, setFormulas] = useState([])
  const [selId, setSelId] = useState('')
  const [ext, setExt] = useState(emptyExt)
  const [capas, setCapas] = useState(CAPAS_EXT.map(emptyCapa))
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => { formulasAPI.list().then(r => setFormulas(r.data)) }, [])

  const loadExt = async (fid) => {
    setSelId(fid)
    if (!fid) { setExt(emptyExt); setCapas(CAPAS_EXT.map(emptyCapa)); return }
    setLoading(true)
    try {
      const r = await extrusionesAPI.get(fid)
      if (r.data) {
        const d = r.data
        setExt({
          maquina: d.maquina || '', extrusora: d.extrusora || '',
          produccion_kg_h: d.produccion_kg_h || '', anel_ar: d.anel_ar || '',
          ibc_exaustor: d.ibc_exaustor || '', ibc_fan: d.ibc_fan || '',
          wind_adjust: d.wind_adjust || '', largura_m: d.largura_m || '',
          comprimento_m: d.comprimento_m || '', peso_kg: d.peso_kg || '',
          cor: d.cor || '', observaciones: d.observaciones || ''
        })
        const capasDB = d.capas || []
        setCapas(CAPAS_EXT.map(nombre => {
          const found = capasDB.find(c => c.nombre_capa === nombre)
          return found ? {
            nombre_capa: nombre,
            vel_prog_rosca: found.vel_prog_rosca || '',
            vel_actual_rpm: found.vel_actual_rpm || '',
            amperagem: found.amperagem || '',
            pressao_fusao_mpa: found.pressao_fusao_mpa || '',
            temperatura_c: found.temperatura_c || ''
          } : emptyCapa(nombre)
        }))
      } else {
        setExt(emptyExt)
        setCapas(CAPAS_EXT.map(emptyCapa))
      }
    } finally {
      setLoading(false)
    }
  }

  const setE = (k, v) => setExt(e => ({ ...e, [k]: v }))
  const setCapa = (i, k, v) => setCapas(cs => cs.map((c, idx) => idx === i ? { ...c, [k]: v } : c))

  const handleSave = async () => {
    if (!selId) return
    setLoading(true)
    try {
      await extrusionesAPI.save({
        formula_id: parseInt(selId),
        ...ext,
        produccion_kg_h: ext.produccion_kg_h ? parseFloat(ext.produccion_kg_h) : null,
        largura_m: ext.largura_m ? parseFloat(ext.largura_m) : null,
        comprimento_m: ext.comprimento_m ? parseFloat(ext.comprimento_m) : null,
        peso_kg: ext.peso_kg ? parseFloat(ext.peso_kg) : null,
        capas: capas.map(c => ({
          ...c,
          vel_actual_rpm: c.vel_actual_rpm ? parseFloat(c.vel_actual_rpm) : null,
          amperagem: c.amperagem ? parseFloat(c.amperagem) : null,
          pressao_fusao_mpa: c.pressao_fusao_mpa ? parseFloat(c.pressao_fusao_mpa) : null,
          temperatura_c: c.temperatura_c ? parseFloat(c.temperatura_c) : null,
        }))
      })
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <PageTopbar
        title="Parámetros de Extrusión"
        subtitle="Registrá condiciones de proceso por fórmula producida"
        actions={selId && (
          <button className="btn btn-green" onClick={handleSave} disabled={loading}>
            {loading ? <Spinner /> : <><Icons.Save /> Guardar</>}
          </button>
        )}
      />
      <div className="page-content">
        {saved && <Alert type="ok">Parámetros de extrusión guardados.</Alert>}

        <div className="card">
          <div className="field" style={{ maxWidth: 400 }}>
            <label>Seleccionar fórmula</label>
            <select value={selId} onChange={e => loadExt(e.target.value)}>
              <option value="">-- Seleccionar fórmula --</option>
              {formulas.map(f => (
                <option key={f.id} value={f.id}>
                  {f.codigo_formula || `F${f.id}`} — {f.descripcion || ''}
                </option>
              ))}
            </select>
          </div>
        </div>

        {!selId ? (
          <EmptyState message="Seleccioná una fórmula para registrar los parámetros de extrusión." />
        ) : (
          <>
            <div className="card">
              <div className="card-title"><Icons.Layers /> Parámetros generales de extrusión</div>
              <div className="form-grid form-grid-4">
                <div className="field"><label>Máquina</label><input value={ext.maquina} onChange={e => setE('maquina', e.target.value)} /></div>
                <div className="field"><label>Extrusora</label><input value={ext.extrusora} onChange={e => setE('extrusora', e.target.value)} /></div>
                <div className="field"><label>Producción (kg/h)</label><input type="number" value={ext.produccion_kg_h} onChange={e => setE('produccion_kg_h', e.target.value)} /></div>
                <div className="field"><label>Color</label><input value={ext.cor} onChange={e => setE('cor', e.target.value)} /></div>
              </div>
              <div className="form-grid form-grid-4">
                <div className="field"><label>Anel de ar</label><input value={ext.anel_ar} onChange={e => setE('anel_ar', e.target.value)} /></div>
                <div className="field"><label>IBC Exaustor</label><input value={ext.ibc_exaustor} onChange={e => setE('ibc_exaustor', e.target.value)} /></div>
                <div className="field"><label>IBC Fan</label><input value={ext.ibc_fan} onChange={e => setE('ibc_fan', e.target.value)} /></div>
                <div className="field"><label>Wind Adjust</label><input value={ext.wind_adjust} onChange={e => setE('wind_adjust', e.target.value)} /></div>
              </div>
              <div className="form-grid form-grid-4">
                <div className="field"><label>Largura (m)</label><input type="number" value={ext.largura_m} onChange={e => setE('largura_m', e.target.value)} /></div>
                <div className="field"><label>Comprimento (m)</label><input type="number" value={ext.comprimento_m} onChange={e => setE('comprimento_m', e.target.value)} /></div>
                <div className="field"><label>Peso (kg)</label><input type="number" value={ext.peso_kg} onChange={e => setE('peso_kg', e.target.value)} /></div>
                <div className="field"><label>Observaciones</label><input value={ext.observaciones} onChange={e => setE('observaciones', e.target.value)} /></div>
              </div>
            </div>

            <div className="card">
              <div className="card-title"><Icons.Layers /> Parámetros por capa</div>
              <div className="table-wrap">
                <table className="layer-table">
                  <thead><tr>
                    <th>Capa</th>
                    <th>Vel. Prog. Rosca</th>
                    <th>Vel. Actual (RPM)</th>
                    <th>Amperagem (A)</th>
                    <th>Pressão Fusão (MPa)</th>
                    <th>Temperatura (°C)</th>
                  </tr></thead>
                  <tbody>
                    {capas.map((capa, i) => (
                      <tr key={i}>
                        <td><strong style={{ color: 'var(--g1)' }}>{capa.nombre_capa}</strong></td>
                        <td><input value={capa.vel_prog_rosca} onChange={e => setCapa(i, 'vel_prog_rosca', e.target.value)} style={{ width: 90 }} /></td>
                        <td><input type="number" value={capa.vel_actual_rpm} onChange={e => setCapa(i, 'vel_actual_rpm', e.target.value)} style={{ width: 80 }} /></td>
                        <td><input type="number" value={capa.amperagem} onChange={e => setCapa(i, 'amperagem', e.target.value)} style={{ width: 80 }} /></td>
                        <td><input type="number" value={capa.pressao_fusao_mpa} onChange={e => setCapa(i, 'pressao_fusao_mpa', e.target.value)} style={{ width: 80 }} /></td>
                        <td><input type="number" value={capa.temperatura_c} onChange={e => setCapa(i, 'temperatura_c', e.target.value)} style={{ width: 80 }} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  )
}
