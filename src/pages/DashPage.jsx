import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

const BADGES = [
  { id:'first',    name:'Primera Misión', icon:'🎯', cond: p => p.length >= 1 },
  { id:'five',     name:'Agente',         icon:'🕵️', cond: p => p.length >= 5 },
  { id:'perfect',  name:'Perfecto',       icon:'⭐', cond: p => p.some(x => x.accuracy >= 100) },
  { id:'historia', name:'Historiador',    icon:'⚔️', cond:(p,ms) => p.filter(x => ms.find(m => m.id === x.mission_id)?.subject === 'hist').length >= 1 },
]

export default function DashPage() {
  const { user, profile } = useAuth()
  const [progress, setProgress] = useState([])
  const [missions, setMissions] = useState([])

  useEffect(() => { loadData() }, [])

  async function loadData() {
    const { data: pr } = await supabase.from('progress').select('*').eq('student_id', user.id).eq('completed', true)
    const { data: ms } = await supabase.from('missions').select('id,subject,title')
    setProgress(pr || [])
    setMissions(ms || [])
  }

  const totalXP    = progress.reduce((s, p) => s + (p.xp_earned   || 0), 0)
  const totalCoins = progress.reduce((s, p) => s + (p.coins_earned || 0), 0)
  const avgAcc     = progress.length
    ? Math.round(progress.reduce((s, p) => s + (p.accuracy || 0), 0) / progress.length)
    : 0
  const rank = totalXP < 500 ? '🕵️ Aprendiz' : totalXP < 1500 ? '🔍 Agente' : '⭐ Detective'

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-extrabold text-white mb-1">📊 Mi Progreso</h1>
      <p className="text-gray-500 text-sm mb-6">
        Hola, <span className="text-teal">{profile?.name}</span>
      </p>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { label:'Misiones',  value: progress.length, icon:'🏆' },
          { label:'XP Total',  value: totalXP,         icon:'⚡' },
          { label:'Monedas',   value: totalCoins,       icon:'🪙' },
          { label:'Precisión', value: `${avgAcc}%`,     icon:'🎯' },
        ].map(s => (
          <div key={s.label} className="bg-white/5 border border-white/10 rounded-2xl p-4 text-center">
            <p className="text-2xl mb-1">{s.icon}</p>
            <p className="text-xl font-bold text-white">{s.value}</p>
            <p className="text-xs text-gray-500">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Rango */}
      <div className="bg-violet/10 border border-violet/30 rounded-2xl p-4 mb-6 text-center">
        <p className="text-2xl font-extrabold text-violet">{rank}</p>
        <p className="text-xs text-gray-500 mt-1">
          Próximo rango a los {totalXP < 500 ? 500 : 1500} XP
        </p>
      </div>

      {/* Insignias */}
      <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">🏅 Insignias</h2>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {BADGES.map(b => {
          const unlocked = b.cond(progress, missions)
          return (
            <div key={b.id} className={`p-4 rounded-2xl border text-center transition-all ${
              unlocked ? 'border-gold/40 bg-gold/5' : 'border-white/5 opacity-40'
            }`}>
              <p className="text-2xl mb-1">{b.icon}</p>
              <p className="text-xs font-semibold text-white">{b.name}</p>
              {!unlocked && <p className="text-[10px] text-gray-600 mt-1">Bloqueada</p>}
            </div>
          )
        })}
      </div>

      {/* Historial */}
      <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">📋 Historial</h2>
      <div className="space-y-2">
        {progress.length === 0 && (
          <p className="text-gray-600 text-sm">Completá misiones para ver tu historial.</p>
        )}
        {progress.map(p => {
          const m = missions.find(x => x.id === p.mission_id)
          return (
            <div key={p.id} className="flex items-center justify-between bg-white/3 border border-white/10 rounded-xl px-4 py-3">
              <span className="text-sm text-white font-medium">{m?.title || p.mission_id}</span>
              <div className="flex gap-2 text-xs">
                <span className="text-teal">+{p.xp_earned} XP</span>
                <span className="text-gray-500">{p.accuracy}%</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}