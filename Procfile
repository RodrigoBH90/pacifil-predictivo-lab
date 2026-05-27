// Comparador.jsx
import React, { useState, useEffect } from 'react'
import { formulasAPI } from '../utils/api'
import { PageTopbar, Icons, Spinner, EmptyState } from '../components/UI'

export default function Comparador() {
  const [formulas, setFormulas] = useState([])
  const [sel, setSel] = useState([null, null, null])
  const [data, setData] = useState([null, null, null])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    formulasAPI.list().then(r => setFormulas(r.data)).finally(() => setLoading(false))
  }, [])

  const selectFormula = async (slot, fid) => {
    const newSel = [...sel]; newSel[slot] = fid ? parseInt(fid) : null; setSel(newSel)
    if (fid) {
      const r = await formulasAPI.get(fid); const nd = [...data]; nd[slot] = r.data; setData(nd)
    } else {
      const nd = [...data]; nd[slot] = null; setData(nd)
    }
  }

  const loaded = data.filter(Boolean)

  // Build all lab props across selected formulas
  const allProps = {}
  loaded.forEach((f, fi) => {
    (f.ensayos || []).forEach(e => {
      const key = `${e.propiedad}__${e.direccion}`
      if (!allProps[key]) allProps[key] = { propiedad: e.propiedad, direccion: e.direccion, unidad: e.unidad, vals: {} }
      allProps[key].vals[fi] = e
    })
  })

  return (
    <>
      <PageTopbar
        title="Comparador de Fórmulas"
        subtitle="Compará composición y resultados de laboratorio entre fórmulas"
      />
      <div className="page-content">
        <div className="card">
          <div className="card-title"><Icons.Compare/> Seleccioná las fórmulas a comparar</div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:12 }}>
            {[0,1,2].map(slot => (
              <div key={slot} className="field">
                <label>Fórmula {slot === 0 ? '(Base)' : slot + 1}</label>
                <select onChange={e => selectFormula(slot, e.target.value)} defaultValue="">
                  <option value="">-- Seleccionar --</option>
                  {formulas.map(f => <option key={f.id} value={f.id}>{f.codigo_formula || `F${f.id}`} — {f.descripcion}</option>)}
                </select>
              </div>
            ))}
          </div>
        </div>

        {loaded.length === 0 ? (
          <EmptyState message="Seleccioná al menos una fórmula para comparar." />
        ) : (
          <>
            <div className="comp-grid">
              {loaded.map((f, i) => (
                <div key={i} className={`comp-card ${i===0?'base':''}`}>
                  <div className={`comp-head ${i===0?'base':''}`}>
                    {i===0 && '★ '}{f.codigo_formula || `F${f.id}`} {i===0&&<span style={{float:'right',fontSize:10,background:'rgba(255,255,255,.2)',padding:'2px 6px',borderRadius:8}}>Base</span>}
                  </div>
                  <div className="comp-row"><span>Producto</span><span>{f.producto||'--'}</span></div>
                  <div className="comp-row"><span>Medida</span><span>{f.medida||'--'}</span></div>
                  <div className="comp-row"><span>Espesor</span><span>{f.espesor_nominal_um ? f.espesor_nominal_um+' µm':'--'}</span></div>
                  <div className="comp-row"><span>Estado</span><span>{f.estado}</span></div>
                </div>
              ))}
            </div>

            {Object.keys(allProps).length > 0 && (
              <div className="card" style={{ marginTop: 12 }}>
                <div className="card-title"><Icons.Flask/> Resultados de laboratorio comparativos</div>
                <div className="table-wrap">
                  <table>
                    <thead><tr>
                      <th>Propiedad</th><th>Dir.</th><th>Unidad</th>
                      {loaded.map((f, i) => <th key={i}>{f.codigo_formula || `F${f.id}`}{i===0?' (base)':''}</th>)}
                      {loaded.length > 1 && <th>Δ (base→2)</th>}
                      {loaded.length > 2 && <th>Δ (base→3)</th>}
                    </tr></thead>
                    <tbody>
                      {Object.values(allProps).map((ap, i) => {
                        const v0 = ap.vals[0]?.valor_promedio
                        return (
                          <tr key={i}>
                            <td>{ap.propiedad}</td>
                            <td><strong>{ap.direccion}</strong></td>
                            <td style={{ fontSize:10, color:'var(--tx3)' }}>{ap.unidad}</td>
                            {loaded.map((_, fi) => {
                              const e = ap.vals[fi]
                              return <td key={fi}>
                                <strong>{e?.flag_no_rompeu ? <span style={{color:'var(--g2)'}}>Não Rompeu</span> : (e?.valor_promedio ?? '--')}</strong>
                              </td>
                            })}
                            {loaded.length > 1 && (() => {
                              const v1 = ap.vals[1]?.valor_promedio
                              if (!v0 || !v1) return <td>--</td>
                              const delta = ((v1 - v0) / v0 * 100)
                              return <td className={delta > 0 ? 'delta-pos' : delta < 0 ? 'delta-neg' : 'delta-neu'}>{delta > 0 ? '+' : ''}{delta.toFixed(1)}%</td>
                            })()}
                            {loaded.length > 2 && (() => {
                              const v2 = ap.vals[2]?.valor_promedio
                              if (!v0 || !v2) return <td>--</td>
                              const delta = ((v2 - v0) / v0 * 100)
                              return <td className={delta > 0 ? 'delta-pos' : delta < 0 ? 'delta-neg' : 'delta-neu'}>{delta > 0 ? '+' : ''}{delta.toFixed(1)}%</td>
                            })()}
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </>
  )
}
