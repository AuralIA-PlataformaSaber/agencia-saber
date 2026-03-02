import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { useNavigate } from 'react-router-dom'

export default function AuthPage() {
  const [mode, setMode]         = useState('login')
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [name, setName]         = useState('')
  const [role, setRole]         = useState('student')
  const [grade, setGrade]       = useState(4)
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(false)
  const navigate = useNavigate()

  async function handleGoogle() {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin + '/aurel'
      }
    })
    if (error) setError(error.message)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true); setError('')
    if (mode === 'login') {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setError(error.message)
      else navigate('/')
    } else {
      const { data, error } = await supabase.auth.signUp({ email, password })
      if (error) { setError(error.message); setLoading(false); return }
      await supabase.from('profiles').insert({
        id: data.user.id,
        name,
        role,
        grade: role === 'student' ? grade : null,
        a11y_profile: 'default'
      })
      navigate('/aurel')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-darker tech-grid flex items-center justify-center p-4">
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-2">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-teal to-violet flex items-center justify-center text-3xl neon-pulse">🎙</div>
            <div className="text-left">
              <h1 className="text-3xl font-bold font-sora bg-gradient-to-r from-teal to-violet bg-clip-text text-transparent">AUREL IA</h1>
              <p className="text-xs text-gray-500 uppercase tracking-widest">Agencia Saber</p>
            </div>
          </div>
        </div>

        {/* Card */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur">

          {/* Tabs */}
          <div className="flex gap-2 mb-6">
            {['login','register'].map(m => (
              <button key={m} onClick={() => setMode(m)}
                className={`flex-1 py-2 rounded-xl text-sm font-semibold transition-all ${
                  mode === m
                    ? 'bg-teal/20 text-teal border border-teal/40'
                    : 'text-gray-500 hover:text-gray-300'
                }`}>
                {m === 'login' ? 'Iniciar Sesión' : 'Registrarse'}
              </button>
            ))}
          </div>

          {/* Botón Google */}
          <button onClick={handleGoogle}
            className="w-full flex items-center justify-center gap-3 py-3 bg-white/5 border border-white/15 rounded-xl text-sm font-semibold text-white hover:bg-white/10 transition-all mb-4">
            <svg width="18" height="18" viewBox="0 0 48 48">
              <path fill="#FFC107" d="M43.6 20H24v8h11.3C33.6 33.1 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34.1 6.5 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20c11 0 19.7-8 19.7-20 0-1.3-.1-2.7-.1-4z"/>
              <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.5 15.1 18.9 12 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7C34.1 6.5 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
              <path fill="#4CAF50" d="M24 44c5.2 0 9.9-1.9 13.5-5l-6.2-5.2C29.4 35.6 26.8 36 24 36c-5.2 0-9.6-2.9-11.3-7.1l-6.5 5C9.5 39.6 16.2 44 24 44z"/>
              <path fill="#1976D2" d="M43.6 20H24v8h11.3c-.9 2.4-2.5 4.4-4.6 5.8l6.2 5.2C40.7 35.7 44 30.3 44 24c0-1.3-.1-2.7-.4-4z"/>
            </svg>
            Continuar con Google
          </button>

          {/* Divisor */}
          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1 h-px bg-white/10"></div>
            <span className="text-xs text-gray-600">o</span>
            <div className="flex-1 h-px bg-white/10"></div>
          </div>

          {/* Formulario */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label className="text-xs text-gray-400 uppercase tracking-wider">Nombre</label>
                  <input value={name} onChange={e => setName(e.target.value)} required
                    className="w-full mt-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:border-teal/50 focus:outline-none"
                    placeholder="Tu nombre" />
                </div>
                <div>
                  <label className="text-xs text-gray-400 uppercase tracking-wider">Rol</label>
                  <select value={role} onChange={e => setRole(e.target.value)}
                    className="w-full mt-1 bg-[#0a1628] border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none">
                    <option value="student">🎒 Estudiante</option>
                    <option value="teacher">👩‍🏫 Docente</option>
                    <option value="family">👨‍👩‍👧 Familiar</option>
                  </select>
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
              </>
            )}
            <div>
              <label className="text-xs text-gray-400 uppercase tracking-wider">Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
                className="w-full mt-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:border-teal/50 focus:outline-none"
                placeholder="tu@email.com" />
            </div>
            <div>
              <label className="text-xs text-gray-400 uppercase tracking-wider">Contraseña</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} required
                className="w-full mt-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:border-teal/50 focus:outline-none"
                placeholder="••••••••" />
            </div>
            {error && <p className="text-red-400 text-sm bg-red-400/10 rounded-xl px-3 py-2">{error}</p>}
            <button type="submit" disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-teal to-violet rounded-xl font-bold text-dark text-sm disabled:opacity-50 hover:opacity-90 transition-all shadow-neon">
              {loading ? 'Cargando...' : mode === 'login' ? '🚀 Entrar a la Agencia' : '✨ Crear Cuenta'}
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-gray-600 mt-4">
          Educación sin barreras · Agencia SABER 2026
        </p>
      </div>
    </div>
  )
}