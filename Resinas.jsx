import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { formulasAPI } from '../utils/api'
import { PageTopbar, estadoBadge, Icons, EmptyState, Spinner } from '../components/UI'

export default function Formulaciones() {
  const nav = useNavigate()
  const [formulas, setFormulas] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  const load = () => formulasAPI.list().then(r => setFormulas(r.data)).finally(() => setLoading(false))
  useEffect(() => { load() }, [])

  const filtered = formulas.filter(f =>
    [f.codigo_formula, f.descripcion, f.producto, f.cliente, f.medida]
      .some(v => v && v.toLowerCase().includes(search.toLowerCase()))
  )

  const handleDelete = async (id, codigo) => {
    if (!confirm(`¿Eliminar fórmula ${codigo}?`)) return
    await formulasAPI.delete(id)
    load()
  }

  const handleDuplicar = async (id) => {
    const r = await formulasAPI.duplicar(id)
    nav(`/formulaciones/${r.data.id}`)
  }

  return (
    <>
      <PageTopbar
        title="Formulaciones"
        subtitle="Gestión de fórmulas de producción multicapa"
        actions={
          <>
            <input
              style={{ border: '1.5px solid var(--g4)', borderRadius: 5, padding: '6px 10px', fontSize: 12, minWidth: 220 }}
              placeholder="Buscar fórmula..."
              value={search} onChange={e => setSearch(e.target.value)}
            />
            <button className="btn btn-green" onClick={() => nav('/formulaciones/nueva')}>
              <Icons.Plus /> Nueva Fórmula
            </button>
            <button className="btn btn-outline" onClick={() => nav('/importador')}>
              <Icons.Upload /> Importar Excel
            </button>
          </>
        }
      />
      <div className="page-content">
        {loading ? (
          <div style={{ textAlign: 'center', padding: 40 }}><Spinner /></div>
        ) : filtered.length === 0 ? (
          <EmptyState message="No hay fórmulas. Importá un Excel o creá una nueva fórmula." />
        ) : (
          <div className="card">
            <div className="table-wrap">
              <table>
                <thead><tr>
                  <th>★</th><th>ID / Código</th><th>Descripción</th>
                  <th>Producto</th><th>Medida</th><th>Espesor</th>
                  <th>Cliente</th><th>Estado</th><th>Ensayos</th><th>Acciones</th>
                </tr></thead>
                <tbody>
                  {filtered.map(f => (
                    <tr key={f.id}>
                      <td style={{ textAlign: 'center', color: f.es_favorita ? 'var(--yr)' : 'var(--g4)', cursor: 'pointer' }}
                          onClick={() => formulasAPI.favorito(f.id).then(load)}>
                        ★
                      </td>
                      <td><strong style={{ color: 'var(--g1)', cursor: 'pointer' }} onClick={() => nav(`/formulaciones/${f.id}`)}>{f.codigo_formula || `F${f.id}`}</strong></td>
                      <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{f.descripcion || '--'}</td>
                      <td>{f.producto || '--'}</td>
                      <td>{f.medida || '--'}</td>
                      <td>{f.espesor_nominal_um ? `${f.espesor_nominal_um} µm` : '--'}</td>
                      <td>{f.cliente || '--'}</td>
                      <td>{estadoBadge(f.estado)}</td>
                      <td style={{ fontSize: 11, color: 'var(--tx3)' }}>{f.n_ensayos || 0}</td>
                      <td>
                        <div style={{ display: 'flex', gap: 4 }}>
                          <button className="btn btn-sm btn-green" onClick={() => nav(`/formulaciones/${f.id}`)}>
                            <Icons.Edit />
                          </button>
                          <button className="btn btn-sm btn-outline" onClick={() => handleDuplicar(f.id)}>
                            <Icons.Copy />
                          </button>
                          <button className="btn btn-sm btn-red" onClick={() => handleDelete(f.id, f.codigo_formula)}>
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
      </div>
    </>
  )
}
