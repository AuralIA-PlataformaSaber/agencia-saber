import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

const SUBJECT_INFO = {
  hist: { icon:'⚔️', label:'Historia',   color:'#ff9f43' },
  math: { icon:'📐', label:'Matemática', color:'#a29bfe' },
  sci:  { icon:'🔬', label:'Ciencias',   color:'#00cec9' },
  lang: { icon:'📖', label:'Lengua',     color:'#fd79a8' },
}

export default function MapPage() {
  const [missions, setMissions] = useState([])
  const [progress, setProgress] = useState({})
  const [filter,   setFilter]   = useState('all')
  const { user } = useAuth()
  const navigate  = useNavigate()

  useEffect(() => { loadData() }, [])

  async function loadData() {
    const { data: ms } = await supabase.from('missions').select('*').order('difficulty')
    setMissions(ms || [])
    if (user) {
      const { data: pr } = await supabase.from('progress').select('*').eq('student_id', user.id)
      const map = {}
      pr?.forEach(p => { map[p.mission_id] = p })
      setProgress(map)
    }
  }

  const filtered  = filter === 'all' ? missions : missions.filter(m => m.subject === filter)
  const totalXP   = Object.values(progress).reduce((s, p) => s + (p.xp_earned || 0), 0)
  const completed = Object.values(progress).filter(p => p.completed).length

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      {/* HUD */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="bg-white/5 border border-white/10 rounded-2xl px-4 py-2 text-sm">
          ⚡ <span className="text-teal font-bold">{totalXP}</span> XP
        </div>
        <div className="bg-white/5 border border-white/10 rounded-2xl px-4 py-2 text-sm">
          🏆 <span className="text-gold font-bold">{completed}</span> misiones
        </div>
        <div className="bg-white/5 border border-white/10 rounded-2xl px-4 py-2 text-sm">
          🕵️ <span className="font-bold">
            {totalXP < 500 ? 'Aprendiz' : totalXP < 1500 ? 'Agente' : 'Detective'}
          </span>
        </div>
      </div>

      {/* Filtros */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {[
          ['all',  '🌐', 'Todas'],
          ['hist', '⚔️', 'Historia'],
          ['math', '📐', 'Mate'],
          ['sci',  '🔬', 'Ciencias'],
          ['lang', '📖', 'Lengua'],
        ].map(([id, icon, label]) => (
          <button key={id} onClick={() => setFilter(id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              filter === id
                ? 'bg-teal/20 text-teal border border-teal/40'
                : 'bg-white/5 text-gray-400 hover:text-white'
            }`}>
            {icon} {label}
          </button>
        ))}
      </div>

      {/* Grid de misiones */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(m => {
          const prog = progress[m.id]
          const done = prog?.completed
          const info = SUBJECT_INFO[m.subject]
          return (
            <button key={m.id} onClick={() => navigate(`/mission/${m.id}`)}
              className={`text-left p-5 rounded-2xl border transition-all hover:scale-[1.02] ${
                done
                  ? 'border-teal/40 bg-teal/5'
                  : 'border-white/10 bg-white/3 hover:border-white/25'
              }`}>
              <div className="flex items-start justify-between mb-3">
                <span className="text-2xl">{info.icon}</span>
                <div className="flex flex-col items-end gap-1">
                  {done && (
                    <span className="text-[10px] bg-teal/20 text-teal rounded-full px-2 py-0.5 font-bold">
                      ✓ COMPLETADA
                    </span>
                  )}
                  <span className="text-[10px] text-gray-500">{'★'.repeat(m.difficulty)}</span>
                </div>
              </div>
              <h3 className="font-bold text-sm text-white mb-1">{m.title}</h3>
              <p className="text-xs text-gray-500 mb-3">{m.subtitle}</p>
              <div className="flex gap-2 text-[10px]">
                <span className="bg-violet/20 text-violet rounded-full px-2 py-0.5">⚡ {m.xp} XP</span>
                <span className="bg-yellow-400/20 text-yellow-400 rounded-full px-2 py-0.5">🪙 {m.coins}</span>
              </div>
            </button>
          )
        })}
        {filtered.length === 0 && (
          <p className="text-gray-600 text-sm col-span-3 text-center py-10">
            No hay misiones aún. Configurá Supabase primero.
          </p>
        )}
      </div>
    </div>
  )
}