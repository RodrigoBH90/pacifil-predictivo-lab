import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { simulacionesAPI } from '../utils/api'
import { PageTopbar, Icons, Spinner, EmptyState, Modal, ConfBar, RiskDot } from '../components/UI'

export default function SimulacionesGuardadas() {
  const nav = useNavigate()
  const [sims, setSims] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)

  const load = () => simulacionesAPI.list().then(r => setSims(r.data)).finally(() => setLoading(false))
  useEffect(() => { load() }, [])

  const handleDelete = async (id) => {
    if (!confirm('¿Eliminar esta simulación?')) return
    await simulacionesAPI.delete(id)
    load()
  }

  const riskColor = { 'Bajo': 'var(--g2)', 'Medio': '#ffc107', 'Alto': '#f44336', 'Gris': '#aaa' }

  return (
    <>
      <PageTopbar
        title="Simulaciones Guardadas"
        subtitle="Historial de predicciones realizadas con el motor predictivo"
        actions={<button className="btn btn-green" onClick={() => nav('/simulador')}><Icons.Atom /> Nueva Simulación</button>}
      />
      <div className="page-content">
        {loading ? (
          <div style={{ textAlign: 'center', padding: 40 }}><Spinner /></div>
        ) : sims.length === 0 ? (
          <EmptyState message="No hay simulaciones guardadas. Usá el Simulador Predictivo para generar predicciones." />
        ) : (
          <div className="card">
            <div className="table-wrap">
              <table>
                <thead><tr>
                  <th>Código</th><th>Descripción</th><th>Producto</th>
                  <th>Objetivo técnico</th><th>Confianza</th><th>Riesgo</th>
                  <th>Usuario</th><th>Fecha</th><th>Acciones</th>
                </tr></thead>
                <tbody>
                  {sims.map(s => (
                    <tr key={s.id}>
                      <td><strong style={{ color: 'var(--g1)' }}>{s.codigo}</strong></td>
                      <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.descripcion || '--'}</td>
                      <td>{s.producto || '--'}</td>
                      <td style={{ fontSize: 11, color: 'var(--tx3)' }}>{s.objetivo_tecnico || '--'}</td>
                      <td><ConfBar value={s.confianza_promedio || 0} /></td>
                      <td>
                        <RiskDot risk={s.riesgo_global} />
                        <span style={{ color: riskColor[s.riesgo_global], fontSize: 11 }}>{s.riesgo_global || '--'}</span>
                      </td>
                      <td style={{ fontSize: 11 }}>{s.usuario}</td>
                      <td style={{ fontSize: 11, color: 'var(--tx3)' }}>
                        {s.created_at ? new Date(s.created_at).toLocaleDateString('es') : '--'}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 4 }}>
                          <button className="btn btn-sm btn-green" onClick={() => setModal(s)}>
                            <Icons.Info /> Ver
                          </button>
                          <button className="btn btn-sm btn-red btn-icon" onClick={() => handleDelete(s.id)}>
                            <Icons.Trash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <Modal open={!!modal} onClose={() => setModal(null)} title={`Simulación ${modal?.codigo}`} width={800}>
          {modal && (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 14, fontSize: 12 }}>
                <div><strong>Producto:</strong> {modal.producto}</div>
                <div><strong>Objetivo:</strong> {modal.objetivo_tecnico}</div>
                <div><strong>Confianza promedio:</strong> {modal.confianza_promedio}%</div>
              </div>

              {modal.formula_json?.length > 0 && (
                <>
                  <strong style={{ fontSize: 12 }}>Composición simulada:</strong>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '8px 0 14px' }}>
                    {modal.formula_json.map((c, i) => (
                      <span key={i} style={{ background: 'var(--g3)', color: 'var(--g1)', padding: '3px 10px', borderRadius: 12, fontSize: 11 }}>
                        {c.material_nombre} <strong>{c.porcentaje}%</strong>
                      </span>
                    ))}
                  </div>
                </>
              )}

              {modal.resultado_json?.length > 0 && (
                <>
                  <strong style={{ fontSize: 12 }}>Resultados predictivos:</strong>
                  <div className="table-wrap" style={{ marginTop: 8 }}>
                    <table>
                      <thead><tr>
                        <th>Propiedad</th><th>Estimado</th><th>Rango</th>
                        <th>Confianza</th><th>Riesgo</th>
                      </tr></thead>
                      <tbody>
                        {modal.resultado_json.map((r, i) => (
                          <tr key={i}>
                            <td>{r.propiedad} <span style={{ fontSize: 10, color: 'var(--tx3)' }}>({r.unidad})</span></td>
                            <td><strong style={{ color: 'var(--g1)' }}>{r.estimado}</strong></td>
                            <td style={{ fontSize: 11, color: 'var(--tx3)' }}>{r.rango_min} – {r.rango_max}</td>
                            <td><ConfBar value={r.confianza} /></td>
                            <td><RiskDot risk={r.riesgo} />{r.riesgo}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          )}
        </Modal>
      </div>
    </>
  )
}
