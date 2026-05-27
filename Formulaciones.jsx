import React from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import Formulaciones from './pages/Formulaciones'
import FormulaDetalle from './pages/FormulaDetalle'
import Simulador from './pages/Simulador'
import SimulacionesGuardadas from './pages/SimulacionesGuardadas'
import Comparador from './pages/Comparador'
import Laboratorio from './pages/Laboratorio'
import Resinas from './pages/Resinas'
import Importador from './pages/Importador'
import Extrusiones from './pages/Extrusiones'
import Configuracion from './pages/Configuracion'

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-layout">
        <Sidebar />
        <div className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/formulaciones" element={<Formulaciones />} />
            <Route path="/formulaciones/nueva" element={<FormulaDetalle />} />
            <Route path="/formulaciones/:id" element={<FormulaDetalle />} />
            <Route path="/simulador" element={<Simulador />} />
            <Route path="/simulaciones" element={<SimulacionesGuardadas />} />
            <Route path="/comparador" element={<Comparador />} />
            <Route path="/laboratorio" element={<Laboratorio />} />
            <Route path="/resinas" element={<Resinas />} />
            <Route path="/importador" element={<Importador />} />
            <Route path="/extrusiones" element={<Extrusiones />} />
            <Route path="/configuracion" element={<Configuracion />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  )
}
