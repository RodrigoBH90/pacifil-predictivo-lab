import axios from 'axios'

const BASE = import.meta.env.VITE_API_URL || ''

const api = axios.create({ baseURL: `${BASE}/api` })

export const formulasAPI = {
  list: () => api.get('/formulas/'),
  get: (id) => api.get(`/formulas/${id}`),
  create: (data) => api.post('/formulas/', data),
  update: (id, data) => api.put(`/formulas/${id}`, data),
  delete: (id) => api.delete(`/formulas/${id}`),
  favorito: (id) => api.post(`/formulas/${id}/favorito`),
  duplicar: (id) => api.post(`/formulas/${id}/duplicar`),
}

export const resinasAPI = {
  list: () => api.get('/resinas/'),
  get: (id) => api.get(`/resinas/${id}`),
  create: (data) => api.post('/resinas/', data),
  update: (id, data) => api.put(`/resinas/${id}`, data),
}

export const laboratorioAPI = {
  list: (formulaId) => api.get(`/laboratorio/${formulaId}`),
  create: (data) => api.post('/laboratorio/', data),
  lote: (ensayos) => api.post('/laboratorio/lote', ensayos),
  delete: (id) => api.delete(`/laboratorio/${id}`),
}

export const simulacionesAPI = {
  predecir: (data) => api.post('/simulaciones/predecir', data),
  list: () => api.get('/simulaciones/'),
  get: (id) => api.get(`/simulaciones/${id}`),
  delete: (id) => api.delete(`/simulaciones/${id}`),
}

export const importadorAPI = {
  preview: (file) => {
    const form = new FormData()
    form.append('file', file)
    return api.post('/importador/preview', form)
  },
  confirmar: (file) => {
    const form = new FormData()
    form.append('file', file)
    return api.post('/importador/confirmar', form)
  },
}

export const extrusionesAPI = {
  get: (formulaId) => api.get(`/extrusiones/${formulaId}`),
  save: (data) => api.post('/extrusiones/', data),
}

export default api
