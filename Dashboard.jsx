import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { formulasAPI, laboratorioAPI, extrusionesAPI, resinasAPI } from '../utils/api'
import { PageTopbar, Icons, Alert, estadoBadge, Spinner, Badge } from '../components/UI'

const CAPAS = ['Interna', 'B', 'C Medio', 'D', 'Externa']
const ESTADOS = ['En prueba', 'Aprobada', 'Descartada', 'Pendiente laboratorio', 'Pendiente campo']

const empty = {
  codigo_formula:'', codigo_muestra:'', descripcion:'', producto:'Silo Bolsa',
  maquina:'', medida:'', largo_m:'', espesor_nominal_um:'', espesor_real_um:'',
  color:'', cliente:'', mercado:'', fecha_produccion:'', turno:'A',
  responsable:'', nro_bobina:'', extrusora:'', estado:'En prueba', observaciones:''
}

export default function FormulaDetalle() {
  const { id } = useParams()
  const nav = useNavigate()
  const isNew = !id || id === 'nueva'

  const [tab, setTab] = useState('general')
  const [form, setForm] = useState(empty)
  const [componentes, setComponentes] = useState([
    { material_nombre:'', fabricante:'', lote:'', resin_id:null,
      capa_interna:0, capa_b:0, capa_c:0, capa_d:0, capa_externa:0, costo_kg:'' }
  ])
  const [ensayos, setEnsayos] = useState([])
  const [resinas, setResinas] = useState([])
  const [loading, setLoading] = useState(!isNew)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    resinasAPI.list().then(r => setResinas(r.data))
    if (!isNew) {
      formulasAPI.get(id).then(r => {
        const d = r.data
        setForm({
          codigo_formula: d.codigo_formula || '',
          codigo_muestra: d.codigo_muestra || '',
          descripcion: d.descripcion || '',
          producto: d.producto || 'Silo Bolsa',
          maquina: d.maquina || '',
          medida: d.medida || '',
          largo_m: d.largo_m || '',
          espesor_nominal_um: d.espesor_nominal_um || '',
          espesor_real_um: d.espesor_real_um || '',
          color: d.color || '',
          cliente: d.cliente || '',
          mercado: d.mercado || '',
          fecha_produccion: d.fecha_produccion || '',
          turno: d.turno || 'A',
          responsable: d.responsable || '',
          nro_bobina: d.nro_bobina || '',
          extrusora: d.extrusora || '',
          estado: d.estado || 'En prueba',
          observaciones: d.observaciones || ''
        })
        // Build componentes from raw DB data
        const compMap = {}
        for (const comp of (d.componentes || [])) {
          const key = comp.material_nombre
          if (!compMap[key]) {
            compMap[key] = {
              material_nombre: comp.material_nombre,
              fabricante: comp.fabricante || '',
              lote: comp.lote || '',
              resin_id: comp.resin_id,
              capa_interna:0, capa_b:0, capa_c:0, capa_d:0, capa_externa:0,
              costo_kg: comp.costo_kg || ''
            }
          }
          // Map capa_id to cap index via caps order
          const capaIdx = (d.capas || []).findIndex(c => c.id === comp.capa_id)
          const fields = ['capa_interna','capa_b','capa_c','capa_d','capa_externa']
          if (capaIdx >= 0) compMap[key][fields[capaIdx]] = comp.porcentaje_capa
        }
        const comps = Object.values(compMap)
        setComponentes(comps.length ? comps : [{ material_nombre:'', fabricante:'', lote:'', resin_id:null, capa_interna:0, capa_b:0, capa_c:0, capa_d:0, capa_externa:0, costo_kg:'' }])
        setEnsayos(d.ensayos || [])
        setLoading(false)
      })
    }
  }, [id])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const setComp = (i, k, v) => {
    setComponentes(cs => cs.map((c, idx) => idx === i ? { ...c, [k]: v } : c))
  }
  const addComp = () => setComponentes(cs => [...cs, { material_nombre:'', fabricante:'', lote:'', resin_id:null, capa_interna:0, capa_b:0, capa_c:0, capa_d:0, capa_externa:0, costo_kg:'' }])
  const removeComp = (i) => setComponentes(cs => cs.filter((_, idx) => idx !== i))

  const capFields = ['capa_interna','capa_b','capa_c','capa_d','capa_externa']
  const capTotals = CAPAS.map((_, ci) =>
    componentes.reduce((s, c) => s + (parseFloat(c[capFields[ci]]) || 0), 0)
  )

  const handleSave = async () => {
    setSaving(true)
    try {
      const payload = {
        ...form,
        largo_m: form.largo_m ? parseFloat(form.largo_m) : null,
        espesor_nominal_um: form.espesor_nominal_um ? parseFloat(form.espesor_nominal_um) : null,
        espesor_real_um: form.espesor_real_um ? parseFloat(form.espesor_real_um) : null,
        componentes: componentes.filter(c => c.material_nombre),
        estructura_capas: [20,20,20,20,20]
      }
      if (isNew) {
        const r = await formulasAPI.create(payload)
        nav(`/formulaciones/${r.data.id}`)
      } else {
        await formulasAPI.update(id, payload)
        setSaved(true)
        setTimeout(() => setSaved(false), 2500)
      }
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div style={{ textAlign:'center', padding:40 }}><Spinner /></div>

  return (
    <>
      <PageTopbar
        title={isNew ? 'Nueva Fórmula' : `${form.codigo_formula || 'F' + id} — ${form.descripcion || 'Sin descripción'}`}
        subtitle={isNew ? 'Crear nueva formulación multicapa' : `${form.producto || ''} · ${form.medida || ''} · ${form.espesor_nominal_um ? form.espesor_nominal_um + ' µm' : ''}`}
        actions={
          <>
            <button className="btn btn-yellow" onClick={() => formulasAPI.favorito(id)}><Icons.Star /> Favorito</button>
            {!isNew && <button className="btn btn-outline" onClick={() => formulasAPI.duplicar(id).then(r => nav(`/formulaciones/${r.data.id}`))}><Icons.Copy /> Duplicar</button>}
            {!isNew && <button className="btn btn-red btn-icon" onClick={() => formulasAPI.delete(id).then(() => nav('/formulaciones'))}><Icons.Trash /></button>}
            <button className="btn btn-green" onClick={handleSave} disabled={saving}>
              {saving ? <Spinner /> : <><Icons.Save /> Guardar</>}
            </button>
          </>
        }
      />
      <div className="page-content">
        {saved && <Alert type="ok">Fórmula guardada correctamente.</Alert>}

        <div className="tabs">
          {['general','capas','ensayos'].map(t => (
            <div key={t} className={`tab ${tab===t?'active':''}`} onClick={() => setTab(t)}>
              {t==='general' && <><Icons.Info/> Datos Generales</>}
              {t==='capas' && <><Icons.Layers/> Composición por Capas</>}
              {t==='ensayos' && <><Icons.Flask/> Resultados Laboratorio</>}
            </div>
          ))}
        </div>

        {tab === 'general' && (
          <div className="card">
            <div className="card-title"><Icons.File/> Datos Generales</div>
            <div className="form-grid form-grid-4">
              <div className="field"><label>ID Fórmula</label><input value={form.codigo_formula} onChange={e => set('codigo_formula', e.target.value)} placeholder="CQ6116-T1"/></div>
              <div className="field"><label>Código de muestra</label><input value={form.codigo_muestra} onChange={e => set('codigo_muestra', e.target.value)} /></div>
              <div className="field"><label>Producto</label>
                <select value={form.producto} onChange={e => set('producto', e.target.value)}>
                  <option>Silo Bolsa</option><option>Film Industrial</option><option>Packaging</option><option>Lona</option><option>Otro</option>
                </select>
              </div>
              <div className="field"><label>Estado</label>
                <select value={form.estado} onChange={e => set('estado', e.target.value)}>
                  {ESTADOS.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div className="form-grid form-grid-4">
              <div className="field"><label>Descripción</label><input value={form.descripcion} onChange={e => set('descripcion', e.target.value)} placeholder="Silo Bolsa 9x75 BP 215mic - Teste 01..."/></div>
              <div className="field"><label>Máquina</label><input value={form.maquina} onChange={e => set('maquina', e.target.value)} /></div>
              <div className="field"><label>Extrusora</label><input value={form.extrusora} onChange={e => set('extrusora', e.target.value)} /></div>
              <div className="field"><label>Nº Bobina</label><input value={form.nro_bobina} onChange={e => set('nro_bobina', e.target.value)} /></div>
            </div>
            <div className="form-grid form-grid-4">
              <div className="field"><label>Medida</label><input value={form.medida} onChange={e => set('medida', e.target.value)} placeholder="9'x75 MTS BP"/></div>
              <div className="field"><label>Largo (m)</label><input type="number" value={form.largo_m} onChange={e => set('largo_m', e.target.value)} /></div>
              <div className="field"><label>Espesor nominal (µm)</label><input type="number" value={form.espesor_nominal_um} onChange={e => set('espesor_nominal_um', e.target.value)} /></div>
              <div className="field"><label>Espesor real prom. (µm)</label><input type="number" value={form.espesor_real_um} onChange={e => set('espesor_real_um', e.target.value)} /></div>
            </div>
            <div className="form-grid form-grid-4">
              <div className="field"><label>Color</label><input value={form.color} onChange={e => set('color', e.target.value)} /></div>
              <div className="field"><label>Cliente / Mercado</label><input value={form.cliente} onChange={e => set('cliente', e.target.value)} /></div>
              <div className="field"><label>Fecha Producción</label><input type="date" value={form.fecha_produccion} onChange={e => set('fecha_produccion', e.target.value)} /></div>
              <div className="field"><label>Turno</label>
                <select value={form.turno} onChange={e => set('turno', e.target.value)}>
                  <option>A</option><option>B</option><option>C</option>
                </select>
              </div>
            </div>
            <div className="form-grid form-grid-2">
              <div className="field"><label>Responsable</label><input value={form.responsable} onChange={e => set('responsable', e.target.value)} /></div>
              <div className="field"><label>Observaciones</label><input value={form.observaciones} onChange={e => set('observaciones', e.target.value)} /></div>
            </div>
          </div>
        )}

        {tab === 'capas' && (
          <div className="card">
            <div className="card-title"><Icons.Layers/> Composición por Capas — 5 capas coextruidas</div>
            {capTotals.some(t => Math.abs(t - 100) > 0.5) && (
              <Alert type="warn">
                {CAPAS.map((c, i) => Math.abs(capTotals[i] - 100) > 0.5 ? `Capa ${c}: ${capTotals[i].toFixed(1)}% ` : '').filter(Boolean).join(' | ')}
                — Cada capa debe sumar 100%.
              </Alert>
            )}
            <div className="table-wrap">
              <table className="layer-table">
                <thead><tr>
                  <th>Material</th><th>Fabricante</th><th>Lote</th>
                  <th className="cap1">Interna %</th>
                  <th className="cap2">Capa B %</th>
                  <th className="cap3">C Medio %</th>
                  <th className="cap4">Capa D %</th>
                  <th className="cap5">Externa %</th>
                  <th>Total %</th><th></th>
                </tr></thead>
                <tbody>
                  {componentes.map((comp, i) => {
                    const total = capFields.reduce((s, f) => s + (parseFloat(comp[f]) || 0), 0)
                    return (
                      <tr key={i}>
                        <td>
                          <input
                            style={{ width: 180 }}
                            value={comp.material_nombre}
                            onChange={e => setComp(i, 'material_nombre', e.target.value)}
                            list={`resinas-list`}
                            placeholder="Nombre material..."
                          />
                        </td>
                        <td><input style={{ width: 90 }} value={comp.fabricante} onChange={e => setComp(i, 'fabricante', e.target.value)} /></td>
                        <td><input style={{ width: 70 }} value={comp.lote} onChange={e => setComp(i, 'lote', e.target.value)} /></td>
                        {capFields.map(f => (
                          <td key={f}>
                            <input type="number" min="0" max="100" step="0.5"
                              value={comp[f] || ''}
                              onChange={e => setComp(i, f, parseFloat(e.target.value) || 0)}
                            />
                          </td>
                        ))}
                        <td className={`layer-total ${Math.abs(total - 100) > 0.5 && total > 0 ? 'error' : ''}`}>
                          {total.toFixed(1)}%
                        </td>
                        <td><button className="btn btn-sm btn-red btn-icon" onClick={() => removeComp(i)}><Icons.Trash/></button></td>
                      </tr>
                    )
                  })}
                  <tr style={{ background: 'var(--g3)', fontWeight: 700 }}>
                    <td colSpan={3} style={{ textAlign: 'right', color: 'var(--g1)', fontSize: 11 }}>Total por capa →</td>
                    {capTotals.map((t, i) => (
                      <td key={i} className={`layer-total ${Math.abs(t - 100) > 0.5 && t > 0 ? 'error' : ''}`}>
                        {t.toFixed(1)}%
                      </td>
                    ))}
                    <td colSpan={2}/>
                  </tr>
                </tbody>
              </table>
            </div>
            <datalist id="resinas-list">
              {resinas.map(r => <option key={r.id} value={r.nombre_comercial} />)}
            </datalist>
            <div style={{ marginTop: 10, display: 'flex', gap: 8 }}>
              <button className="btn btn-outline" onClick={addComp}><Icons.Plus/> Agregar material</button>
              <button className="btn btn-green" onClick={() => nav('/simulador')}><Icons.Atom/> Simular esta fórmula</button>
            </div>
          </div>
        )}

        {tab === 'ensayos' && (
          <div className="card">
            <div className="card-title"><Icons.Flask/> Resultados de Laboratorio</div>
            {ensayos.length === 0 ? (
              <div style={{ textAlign:'center', padding:20, color:'var(--tx3)', fontSize:12 }}>
                No hay ensayos cargados. Importá un Excel o usá el módulo de Laboratorio.
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead><tr>
                    <th>Tipo</th><th>Propiedad</th><th>Dir.</th>
                    <th>Promedio</th><th>Mín.</th><th>Máx.</th>
                    <th>Unidad</th><th>Norma</th><th>Estado</th>
                  </tr></thead>
                  <tbody>
                    {ensayos.map(e => (
                      <tr key={e.id}>
                        <td><span className="badge badge-blue" style={{ fontSize: 10 }}>{e.tipo_ensayo}</span></td>
                        <td>{e.propiedad}</td>
                        <td><strong>{e.direccion || '--'}</strong></td>
                        <td><strong>{e.flag_no_rompeu ? <span style={{ color:'var(--g2)' }}>Não Rompeu</span> : (e.valor_promedio ?? '--')}</strong></td>
                        <td style={{ color:'var(--tx3)' }}>{e.valor_minimo ?? '--'}</td>
                        <td style={{ color:'var(--tx3)' }}>{e.valor_maximo ?? '--'}</td>
                        <td style={{ color:'var(--tx3)' }}>{e.unidad || '--'}</td>
                        <td style={{ fontSize: 10 }}>{e.norma || '--'}</td>
                        <td><span className={`badge badge-${e.estado==='válido'?'green':'yellow'}`}>{e.estado}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  )
}
