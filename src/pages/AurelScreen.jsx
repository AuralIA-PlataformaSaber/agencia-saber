import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const PROFILES = [
  { id:'blind',     icon:'👁️‍🗨️', name:'Ciego',          desc:'Voz + teclado' },
  { id:'lowvision', icon:'🔍',    name:'Baja Visión',    desc:'Alto contraste' },
  { id:'neuro',     icon:'🧩',    name:'Neurodivergente',desc:'Lectura fácil' },
  { id:'deaf',      icon:'👂',    name:'Sordo',          desc:'Alertas visuales' },
  { id:'default',   icon:'✦',    name:'Estándar',       desc:'Sin adaptación' },
]

export default function AurelScreen() {
  const [selected, setSelected] = useState('default')
  const { updateA11yProfile }   = useAuth()
  const navigate = useNavigate()

  async function confirm() {
    await updateA11yProfile(selected)
    navigate('/map')
  }

  return (
    <div className="min-h-screen bg-dark flex flex-col items-center justify-center p-6">
      <div className="flex items-center gap-4 mb-2">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-teal to-violet flex items-center justify-center text-3xl shadow-[0_0_40px_rgba(0,229,200,0.4)]">🎙</div>
        <div>
          <h1 className="text-4xl font-extrabold font-sora bg-gradient-to-r from-teal to-violet bg-clip-text text-transparent">AUREL IA</h1>
          <p className="text-xs text-gray-500 uppercase tracking-widest">Motor de Accesibilidad Adaptativa</p>
        </div>
      </div>
      <div className="bg-yellow-400/10 border border-yellow-400/30 rounded-full px-4 py-1.5 text-yellow-400 text-xs font-bold tracking-wider mb-6">
        ⚡ Impulsando · AGENCIA SABER
      </div>
      <p className="text-xs text-gray-500 uppercase tracking-widest mb-5">Elegí tu perfil de accesibilidad</p>
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 w-full max-w-2xl mb-6">
        {PROFILES.map(p => (
          <button key={p.id} onClick={() => setSelected(p.id)}
            aria-pressed={selected === p.id}
            className={`flex flex-col items-center p-4 rounded-2xl border-2 transition-all ${
              selected === p.id
                ? 'border-teal/70 bg-teal/10 scale-105 shadow-[0_0_20px_rgba(0,229,200,0.3)]'
                : 'border-white/10 hover:border-white/30'
            }`}>
            <span className="text-3xl mb-2">{p.icon}</span>
            <span className="text-xs font-bold text-white">{p.name}</span>
            <span className="text-[10px] text-gray-500 mt-1">{p.desc}</span>
          </button>
        ))}
      </div>
      <button onClick={confirm}
        className="px-10 py-3.5 bg-gradient-to-r from-teal to-violet rounded-2xl font-bold text-dark text-sm hover:scale-105 transition-transform shadow-[0_0_30px_rgba(0,229,200,0.3)]">
        ¡Entrar a la Agencia! →
      </button>
    </div>
  )
}