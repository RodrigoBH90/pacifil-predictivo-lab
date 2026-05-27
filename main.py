import React, { useState, useRef } from 'react'
import { importadorAPI } from '../utils/api'
import { PageTopbar, Icons, Alert, Spinner } from '../components/UI'

export default function Importador() {
  const [step, setStep] = useState('upload') // upload | preview | done
  const [preview, setPreview] = useState(null)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [drag, setDrag] = useState(false)
  const [file, setFile] = useState(null)
  const inputRef = useRef()

  const processFile = async (f) => {
    setFile(f)
    setLoading(true)
    setError(null)
    try {
      const r = await importadorAPI.preview(f)
      setPreview(r.data)
      setStep('preview')
    } catch (e) {
      setError('Error leyendo el archivo: ' + (e.response?.data?.detail || e.message))
    } finally {
      setLoading(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault(); setDrag(false)
    const f = e.dataTransfer.files[0]
    if (f) processFile(f)
  }

  const confirmar = async () => {
    setLoading(true)
    try {
      const r = await importadorAPI.confirmar(file)
      setResult(r.data)
      setStep('done')
    } catch (e) {
      setError('Error importando: ' + (e.response?.data?.detail || e.message))
    } finally {
      setLoading(false)
    }
  }

  const reset = () => { setStep('upload'); setPreview(null); setResult(null); setFile(null); setError(null) }

  return (
    <>
      <PageTopbar
        title="Importador de Excel"
        subtitle="Cargá archivos con datos de dosadores, laboratorio y resultados analíticos"
      />
      <div className="page-content">
        {error && <Alert type="err">{error}</Alert>}

        {step === 'upload' && (
          <div className="card">
            <div className="card-title"><Icons.Upload/> Subir archivo Excel</div>
            <div
              className={`import-zone ${drag ? 'drag' : ''}`}
              onDragOver={e => { e.preventDefault(); setDrag(true) }}
              onDragLeave={() => setDrag(false)}
              onDrop={handleDrop}
              onClick={() => inputRef.current.click()}
            >
              {loading ? <Spinner /> : <Icons.Upload />}
              <p>Arrastrá o hacé clic para seleccionar el archivo Excel</p>
              <small>Acepta .xlsx · .xls · Máximo 20 MB</small>
            </div>
            <input ref={inputRef} type="file" accept=".xlsx,.xls" style={{ display:'none' }}
              onChange={e => e.target.files[0] && processFile(e.target.files[0])} />

            <div style={{ marginTop: 16 }}>
              <div className="card-title" style={{ fontSize:12 }}><Icons.Info/> ¿Qué puede importar el sistema?</div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:10, fontSize:12 }}>
                <div style={{ background:'var(--g3)', borderRadius:6, padding:'8px 12px' }}>
                  <strong style={{color:'var(--g1)'}}>Hojas de Dosador</strong><br/>
                  <span style={{color:'var(--tx3)'}}>Composición por capa, materiales, datos de producción y extrusión.</span>
                </div>
                <div style={{ background:'var(--g3)', borderRadius:6, padding:'8px 12px' }}>
                  <strong style={{color:'var(--g1)'}}>Resultados Analíticos</strong><br/>
                  <span style={{color:'var(--tx3)'}}>Tracción, módulo, elongación, perforación, COF, espesor (ASTM D882, F1306, D1894...).</span>
                </div>
                <div style={{ background:'var(--g3)', borderRadius:6, padding:'8px 12px' }}>
                  <strong style={{color:'var(--g1)'}}>Elmendorf</strong><br/>
                  <span style={{color:'var(--tx3)'}}>Rasgo Elmendorf DM/DT, con soporte para "Não Rompeu" (ASTM D1922).</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 'preview' && preview && (
          <div className="card">
            <div className="card-title"><Icons.Info/> Vista previa — {preview.nombre_archivo}</div>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:10, marginBottom:14 }}>
              <div className="stat-card"><div className="lbl">Hojas detectadas</div><div className="val">{preview.hojas.length}</div></div>
              <div className="stat-card"><div className="lbl">Hojas a importar</div><div className="val">{preview.hojas.filter(h => h.importar).length}</div></div>
            </div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Nombre de hoja</th><th>Tipo detectado</th><th>Filas de datos</th><th>Importar</th></tr></thead>
                <tbody>
                  {preview.hojas.map((h, i) => (
                    <tr key={i}>
                      <td><strong>{h.nombre}</strong></td>
                      <td>
                        <span className={`badge badge-${h.tipo==='dosador'?'blue':h.tipo==='laboratorio'?'green':h.tipo==='elmendorf'?'purple':'gray'}`}>
                          {h.tipo}
                        </span>
                      </td>
                      <td>{h.n_filas}</td>
                      <td>{h.importar ? '✅' : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ display:'flex', gap:8, marginTop:12 }}>
              <button className="btn btn-green" onClick={confirmar} disabled={loading}>
                {loading ? <Spinner /> : <><Icons.Check/> Confirmar importación</>}
              </button>
              <button className="btn btn-red" onClick={reset}><Icons.X/> Cancelar</button>
            </div>
          </div>
        )}

        {step === 'done' && result && (
          <div className="card">
            <div style={{ textAlign:'center', padding:'20px 0' }}>
              <div style={{ fontSize:40, marginBottom:8 }}>✅</div>
              <strong style={{ color:'var(--g1)', fontSize:16 }}>¡Importación completada!</strong>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:10, marginBottom:14 }}>
              <div className="stat-card"><div className="lbl">Fórmulas creadas</div><div className="val">{result.formulas_creadas?.length || 0}</div></div>
              <div className="stat-card"><div className="lbl">Ensayos creados</div><div className="val">{result.ensayos_creados || 0}</div></div>
              <div className="stat-card"><div className="lbl">Materiales detectados</div><div className="val">{result.materiales_detectados?.length || 0}</div></div>
              <div className="stat-card"><div className="lbl">Errores</div><div className="val" style={{color: result.errores?.length ? 'var(--rd)':'var(--g2)'}}>{result.errores?.length || 0}</div></div>
            </div>
            {result.alertas?.length > 0 && result.alertas.map((a, i) => <Alert key={i} type="warn">{a}</Alert>)}
            {result.errores?.length > 0 && result.errores.map((e, i) => <Alert key={i} type="err">{e}</Alert>)}
            <button className="btn btn-outline" onClick={reset}><Icons.Upload/> Importar otro archivo</button>
          </div>
        )}
      </div>
    </>
  )
}
