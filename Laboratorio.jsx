import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { simulacionesAPI, resinasAPI, formulasAPI } from '../utils/api'
import { PageTopbar, Icons, Alert, Spinner, ConfBar, RiskDot } from '../components/UI'

const RESINAS_DEFAULT = [
  { material_nombre: 'DOWLEX NG2045B', porcentaje: 75 },
  { material_nombre: 'TX7001', porcentaje: 10 },
  { material_nombre: 'MB Branco', porcentaje: 8 },
  { material_nombre: 'Combo Preto', porcentaje: 5 },
  { material_nombre: 'Slip/Antiblock', porcentaje: 2 },
]

const OBJETIVOS = [
  'Balance general', 'Mejorar Dart / impacto', 'Mejorar perforación',
  'Mejorar elongación', 'Mejorar módulo', 'Mejorar tear',
  'Mejorar sellado', 'Reducir costo', 'Mejorar procesabilidad'
]

export default function Simulador() {
  const nav = useNavigate()
  const [resinas, setResinas] = useState([])
  const [formulas, setFormulas] = useState([])
  const [componentes, setComponentes] = useState(RESINAS_DEFAULT)
  const [config, setConfig] = useState({ producto:'Silo Bolsa', objetivo:'Balance general', espesor:215, medida:"9'x75 MTS BP" })
  const [resultado, setResultado] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    resinasAPI.list().then(r => setResinas(r.data))
    formulasAPI.list().then(r => setFormulas(r.data))
  }, [])

  const total = componentes.reduce((s, c) => s + (parseFloat(c.porcentaje) || 0), 0)

  const setComp = (i, k, v) => setComponentes(cs => cs.map((c, idx) => idx === i ? { ...c, [k]: v } : c))
  const addComp = () => setComponentes(cs => [...cs, { material_nombre: '', porcentaje: 0 }])
  const removeComp = (i) => setComponentes(cs => cs.filter((_, idx) => idx !== i))

  const loadFromFormula = (fid) => {
    const f = formulas.find(x => x.id === parseInt(fid))
    if (!f) return
    // Reset and load (simplified: just update config)
    setConfig(c => ({
      ...c,
      producto: f.producto || c.producto,
      espesor: f.espesor_nominal_um || c.espesor,
      medida: f.medida || c.medida
    }))
  }

  const predecir = async () => {
    if (Math.abs(total - 100) > 5) {
      setError(`La suma de materiales es ${total.toFixed(0)}%. Debe ser 100%.`)
      return
    }
    setError(null)
    setLoading(true)
    try {
      const r = await simulacionesAPI.predecir({
        descripcion: `${config.objetivo} - ${config.medida}`,
        producto: config.producto,
        objetivo_tecnico: config.objetivo,
        espesor_um: parseFloat(config.espesor),
        componentes: componentes.filter(c => c.material_nombre && parseFloat(c.porcentaje) > 0)
          .map(c => ({ material_nombre: c.material_nombre, porcentaje: parseFloat(c.porcentaje) }))
      })
      setResultado(r.data)
      window.scrollTo(0, document.body.scrollHeight)
    } catch (e) {
      setError('Error al predecir: ' + (e.response?.data?.detail || e.message))
    } finally {
      setLoading(false)
    }
  }

  const riskColor = { 'Bajo': 'var(--g2)', 'Medio': '#ffc107', 'Alto': '#f44336', 'Gris': '#aaa' }

  return (
    <>
      <PageTopbar
        title="Simulador Predictivo Lab"
        subtitle="Combiná resinas, capas y parámetros para estimar resultados antes de producir"
        actions={
          <>
            {formulas.length > 0 && (
              <select style={{ border: '1.5px solid var(--g4)', borderRadius: 5, padding: '6px 9px', fontSize: 12 }}
                onChange={e => loadFromFormula(e.target.value)} defaultValue="">
                <option value="">Cargar desde fórmula...</option>
                {formulas.map(f => <option key={f.id} value={f.id}>{f.codigo_formula || `F${f.id}`} — {f.descripcion}</option>)}
              </select>
            )}
            <button className="btn btn-green" onClick={predecir} disabled={loading}>
              {loading ? <Spinner /> : <><Icons.Sparkles/> Predecir resultados</>}
            </button>
            <button className="btn btn-outline" onClick={() => nav('/simulaciones')}><Icons.History/> Historial</button>
          </>
        }
      />
      <div className="page-content">
        {error && <Alert type="err">{error}</Alert>}

        <div className="card">
          <div className="card-title"><Icons.Info/> Datos generales de simulación</div>
          <div className="form-grid form-grid-4">
            <div className="field"><label>Producto</label>
              <select value={config.producto} onChange={e => setConfig(c => ({ ...c, producto: e.target.value }))}>
                <option>Silo Bolsa</option><option>Film Industrial</option><option>Packaging</option><option>Lona</option>
              </select>
            </div>
            <div className="field"><label>Espesor objetivo (µm)</label>
              <input type="number" value={config.espesor} onChange={e => setConfig(c => ({ ...c, espesor: e.target.value }))} />
            </div>
            <div className="field"><label>Medida</label>
              <input value={config.medida} onChange={e => setConfig(c => ({ ...c, medida: e.target.value }))} />
            </div>
            <div className="field"><label>Objetivo técnico</label>
              <select value={config.objetivo} onChange={e => setConfig(c => ({ ...c, objetivo: e.target.value }))}>
                {OBJETIVOS.map(o => <option key={o}>{o}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-title"><Icons.Layers/> Composición de la fórmula simulada</div>
          <div style={{ display: 'flex', gap: 20, marginBottom: 12, alignItems: 'center' }}>
            <span style={{ fontSize: 12, color: 'var(--tx2)' }}>Total:</span>
            <strong style={{ fontSize: 16, color: Math.abs(total-100) < 1 ? 'var(--g2)' : 'var(--rd)' }}>
              {total.toFixed(1)}%
            </strong>
            {Math.abs(total-100) >= 1 && (
              <span style={{ fontSize: 11, color: 'var(--rd)' }}>→ debe sumar 100%</span>
            )}
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr>
                <th>Material / Resina</th><th>% en fórmula</th><th></th>
              </tr></thead>
              <tbody>
                {componentes.map((comp, i) => (
                  <tr key={i}>
                    <td>
                      <input
                        value={comp.material_nombre}
                        onChange={e => setComp(i, 'material_nombre', e.target.value)}
                        list="resinas-sim-list"
                        placeholder="Nombre de resina/material..."
                        style={{ width: 260, border: '1px solid var(--g4)', borderRadius: 4, padding: '4px 8px', fontSize: 12 }}
                      />
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <input
                          type="number" min="0" max="100" step="0.5"
                          value={comp.porcentaje}
                          onChange={e => setComp(i, 'porcentaje', e.target.value)}
                          style={{ width: 80, border: '1px solid var(--g4)', borderRadius: 4, padding: '4px 6px', fontSize: 12, textAlign: 'center' }}
                        />
                        <div style={{ flex: 1, maxWidth: 120 }}>
                          <div className="conf-bar">
                            <div className="conf-fill" style={{ width: `${Math.min(100, comp.porcentaje)}%` }}/>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <button className="btn btn-sm btn-red btn-icon" onClick={() => removeComp(i)}><Icons.Trash/></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <datalist id="resinas-sim-list">
            {resinas.map(r => <option key={r.id} value={r.nombre_comercial}/>)}
          </datalist>
          <div style={{ marginTop: 10, display: 'flex', gap: 8 }}>
            <button className="btn btn-outline" onClick={addComp}><Icons.Plus/> Agregar material</button>
            <button className="btn btn-green" onClick={predecir} disabled={loading}>
              {loading ? <Spinner /> : <><Icons.Sparkles/> Predecir</>}
            </button>
          </div>
        </div>

        {resultado && (
          <>
            <div className="interp-box">
              📊 {resultado.interpretacion}
            </div>

            <div className="card" style={{ marginBottom: 8 }}>
              <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: 12, marginBottom: 10 }}>
                <span>Código simulación: <strong style={{ color:'var(--g1)' }}>{resultado.codigo}</strong></span>
                <span>Confianza promedio: <strong>{resultado.confianza_promedio}%</strong></span>
                <span>Riesgo global: <strong style={{ color: riskColor[resultado.riesgo_global] }}>{resultado.riesgo_global}</strong></span>
                {resultado.propiedades_ponderadas && (
                  <>
                    <span>Densidad pond.: <strong>{resultado.propiedades_ponderadas.densidad?.toFixed(3)} g/cm³</strong></span>
                    <span>MFI pond.: <strong>{resultado.propiedades_ponderadas.mfi?.toFixed(2)} g/10min</strong></span>
                  </>
                )}
              </div>
            </div>

            <div className="card">
              <div className="card-title"><Icons.Sparkles/> Resultados predictivos estimados</div>
              <div className="table-wrap">
                <table>
                  <thead><tr>
                    <th>Propiedad</th><th>Estimado</th><th>Rango esperado</th>
                    <th>Confianza</th><th>Riesgo</th><th>Fórmulas similares</th>
                  </tr></thead>
                  <tbody>
                    {resultado.resultados.map((r, i) => (
                      <tr key={i}>
                        <td><strong>{r.propiedad}</strong> <span style={{ fontSize:10, color:'var(--tx3)' }}>({r.unidad})</span></td>
                        <td><strong style={{ fontSize: 14, color:'var(--g1)' }}>{r.estimado}</strong></td>
                        <td style={{ color:'var(--tx3)', fontSize:11 }}>{r.rango_min} – {r.rango_max}</td>
                        <td><ConfBar value={r.confianza}/></td>
                        <td><RiskDot risk={r.riesgo}/>{r.riesgo}</td>
                        <td style={{ fontSize:10, color:'var(--tx3)' }}>{r.similares}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="alert alert-warn" style={{ marginTop: 12 }}>
                ⚠️ {resultado.advertencia}
              </div>
            </div>

            {resultado.similares?.length > 0 && (
              <div className="card">
                <div className="card-title"><Icons.Compare/> Fórmulas históricas más similares</div>
                <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
                  {resultado.similares.map((s, i) => (
                    <div key={i} style={{ background:'var(--g3)', border:'1px solid var(--g4)', borderRadius:6, padding:'8px 14px', cursor:'pointer', fontSize:12 }}
                      onClick={() => nav(`/formulaciones/${s.id}`)}>
                      <strong style={{ color:'var(--g1)' }}>{s.codigo}</strong>
                      <div style={{ color:'var(--tx3)', fontSize:11 }}>Similitud: <strong style={{ color:'var(--g2)' }}>{s.similitud}%</strong></div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </>
  )
}
