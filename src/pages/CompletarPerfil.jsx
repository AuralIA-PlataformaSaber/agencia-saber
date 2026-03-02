import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function CompletarPerfil() {
  const { user, createProfile } = useAuth()
  const navigate = useNavigate()
  const [name,    setName]    = useState(user?.user_metadata?.full_name || '')
  const [role,    setRole]    = useState('student')
  const [grade,   setGrade]   = useState(4)
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      await createProfile(user.id, name, role, grade)
      navigate('/aurel')
    } catch (err) {
      setError('Hubo un error. Intentá de nuevo.')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-darker tech-grid flex items-center justify-center p-4">
      <div className="w-full max-w-md">

        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🕵️</div>
          <h1 className="text-2xl font-extrabold text-white mb-1">¡Casi listo, Agente!</h1>
          <p className="text-gray-500 text-sm">Completá tu perfil para unirte a la Agencia SABER</p>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs text-gray-400 uppercase tracking-wider">Tu nombre</label>
              <input value={name} onChange={e => setName(e.target.value)} required
                className="w-full mt-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:border-teal/50 focus:outline-none"
                placeholder="¿Cómo te llamás?" />
            </div>
            <div>
              <label className="text-xs text-gray-400 uppercase tracking-wider">Soy...</label>
              <div className="grid grid-cols-3 gap-2 mt-1">
                {[
                  { id:'student', icon:'🎒', label:'Estudiante' },
                  { id:'teacher', icon:'👩‍🏫', label:'Docente' },
                  { id:'family',  icon:'👨‍👩‍👧', label:'Familiar' },
                ].map(r => (
                  <button key={r.id} type="button" onClick={() => setRole(r.id)}
                    className={`flex flex-col items-center py-3 rounded-xl border-2 transition-all ${
                      role === r.id
                        ? 'border-teal/70 bg-teal/10 text-teal'
                        : 'border-white/10 text-gray-400 hover:border-white/30'
                    }`}>
                    <span className="text-2xl mb-1">{r.icon}</span>
                    <span className="text-xs font-semibold">{r.label}</span>
                  </button>
                ))}
              </div>
            </div>
            {role === 'student' && (
              <div>
                <label className="text-xs text-gray-400 uppercase tracking-wider">Grado</label>
                <select value={grade} onChange={e => setGrade(parseInt(e.target.value))}
                  className="w-full mt-1 bg-[#0a1628] border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none">
                  {[4,5,6,7,8,9].map(g => <option key={g} value={g}>{g}° grado</option>)}
                </select>
              </div>
            )}
            {error && <p className="text-red-400 text-sm bg-red-400/10 rounded-xl px-3 py-2">{error}</p>}
            <button type="submit" disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-teal to-violet rounded-xl font-bold text-dark text-sm disabled:opacity-50 shadow-neon">
              {loading ? 'Guardando...' : '🚀 Unirme a la Agencia'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}