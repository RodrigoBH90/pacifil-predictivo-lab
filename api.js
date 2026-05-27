import React from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { Icons } from './UI'

const navItems = [
  { section: 'PRINCIPAL' },
  { to: '/', label: 'Dashboard', icon: Icons.Home },
  { section: 'PRODUCCIÓN' },
  { to: '/formulaciones', label: 'Formulación', icon: Icons.File },
  { to: '/simulador', label: 'Simulador Predictivo', icon: Icons.Atom, highlight: true },
  { to: '/simulaciones', label: 'Simulaciones Guardadas', icon: Icons.History },
  { to: '/comparador', label: 'Comparador', icon: Icons.Compare },
  { to: '/laboratorio', label: 'Laboratorio', icon: Icons.Flask },
  { to: '/resinas', label: 'Bibl. Resinas', icon: Icons.DB },
  { to: '/importador', label: 'Importar Excel', icon: Icons.Upload },
  { section: 'OPERACIONES' },
  { to: '/extrusiones', label: 'Extrusión', icon: Icons.Layers },
  { to: '/configuracion', label: 'Configuración', icon: Icons.Settings },
]

export default function Sidebar() {
  return (
    <nav className="sidebar">
      <div className="sidebar-logo">
        <div className="brand">
          <span style={{ fontSize: 18 }}>🌿</span>
          <div>
            <div>PACIFIL BRASIL</div>
            <div className="sub">Sistema de Gestión</div>
          </div>
        </div>
      </div>

      {navItems.map((item, i) => {
        if (item.section) {
          return (
            <div key={i} className="sidebar-section">
              <div className="sidebar-section-title">{item.section}</div>
            </div>
          )
        }
        const Icon = item.icon
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `nav-item${isActive ? ' active' : ''}${item.highlight ? ' highlight' : ''}`
            }
          >
            <Icon />
            {item.label}
          </NavLink>
        )
      })}

      <div className="sidebar-user">
        <div className="name">Rodrigo Barrios</div>
        <div className="role">CEO</div>
      </div>
    </nav>
  )
}
