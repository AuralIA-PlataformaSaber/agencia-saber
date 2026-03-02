import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'

const PROFILE_ICONS = { blind:'👁️‍🗨️', lowvision:'🔍', neuro:'🧩', deaf:'👂', default:'✦' }

export default function Layout({ children }) {
  const { profile } = useAuth()
  const navigate    = useNavigate()
  const location    = useLocation()

  const tabs = profile?.role === 'teacher'
    ? [{ path:'/map', icon:'🗺️', label:'Mapa' }, { path:'/teacher', icon:'👩‍🏫', label:'Docente' }]
    : [{ path:'/map', icon:'🗺️', label:'Mapa' }, { path:'/dash', icon:'📊', label:'Progreso' }, { path:'/teacher', icon:'👩‍🏫', label:'Docente' }]

  async function logout() {
    await supabase.auth.signOut()
    navigate('/auth')
  }

  return (
    <div className="min-h-screen bg-dark">
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 py-2.5 bg-dark/80 backdrop-blur border-b border-white/10">
        <div className="font-sora font-extrabold text-lg tracking-tight">
          AGENCIA <span className="text-teal">SABER</span>
        </div>
        <div className="flex gap-1">
          {tabs.map(t => (
            <button key={t.path} onClick={() => navigate(t.path)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                location.pathname === t.path ? 'bg-teal/20 text-teal' : 'text-gray-400 hover:text-white'
              }`}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => navigate('/aurel')} className="text-xs bg-teal/10 border border-teal/30 text-teal rounded-full px-3 py-1 font-bold">
            {PROFILE_ICONS[profile?.a11y_profile || 'default']} Perfil
          </button>
          <button onClick={logout} className="text-xs text-gray-500 hover:text-red-400 transition-colors">Salir</button>
        </div>
      </nav>
      <main className="pt-14">{children}</main>
    </div>
  )
}