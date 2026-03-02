import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

export default function MissionPage() {
  const { id }            = useParams()
  const { user, profile } = useAuth()
  const navigate          = useNavigate()
  const [mission,  setMission]  = useState(null)
  const [stepIdx,  setStepIdx]  = useState(0)
  const [selected, setSelected] = useState(null)
  const [answered, setAnswered] = useState(false)
  const [correct,  setCorrect]  = useState(0)
  const [done,     setDone]     = useState(false)
  const [chatOpen, setChatOpen] = useState(false)
  const [msgs,     setMsgs]     = useState([{ role:'ai', text:'¡Hola! Soy Sofía 🕵️ ¿En qué te ayudo con esta misión?' }])
  const [input,    setInput]    = useState('')
  const [aiLoading,setAiLoading]= useState(false)

  useEffect(() => { loadMission() }, [id])

  async function loadMission() {
    const { data } = await supabase.from('missions').select('*').eq('id', id).single()
    setMission(data)
  }

  function answer(idx) {
    if (answered) return
    setSelected(idx)
    setAnswered(true)
    const step = mission.steps[stepIdx]
    if (idx === step.ans) setCorrect(c => c + 1)
    if (profile?.a11y_profile === 'blind') {
      const text = idx === step.ans ? '¡Correcto!' : `Incorrecto. La respuesta era: ${step.opts[step.ans]}`
      window.speechSynthesis?.speak(
        Object.assign(new SpeechSynthesisUtterance(text), { lang:'es-ES' })
      )
    }
  }

  async function next() {
    const steps = mission.steps
    const wasCorrect = selected === steps[stepIdx].ans
    if (stepIdx + 1 >= steps.length) {
      const totalCorrect = correct + (wasCorrect ? 1 : 0)
      const acc = Math.round(totalCorrect / steps.length * 100)
      await supabase.from('progress').upsert({
        student_id:   user.id,
        mission_id:   id,
        completed:    true,
        score:        totalCorrect,
        accuracy:     acc,
        xp_earned:    Math.round(mission.xp * acc / 100),
        coins_earned: Math.round(mission.coins * acc / 100),
        completed_at: new Date().toISOString()
      }, { onConflict: 'student_id,mission_id' })
      setDone(true)
    } else {
      setStepIdx(s => s + 1)
      setSelected(null)
      setAnswered(false)
    }
  }

  async function sendChat(e) {
    e.preventDefault()
    if (!input.trim()) return
    const userMsg = input.trim()
    setInput('')
    setMsgs(m => [...m, { role:'user', text: userMsg }])
    setAiLoading(true)
    const apiKey = import.meta.env.VITE_CLAUDE_API_KEY
    const step   = mission?.steps[stepIdx]
    if (apiKey && apiKey.startsWith('sk-ant')) {
      try {
        const res = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': apiKey,
            'anthropic-version': '2023-06-01'
          },
          body: JSON.stringify({
            model: 'claude-haiku-4-5-20251001',
            max_tokens: 300,
            system: `Eres Sofía, tutora de la Agencia SABER. Eres amigable, breve y pedagógica.
La misión es "${mission?.title}". Pregunta actual: "${step?.q}".
Perfil del estudiante: ${profile?.a11y_profile}.
${profile?.a11y_profile === 'neuro' ? 'Usa frases muy cortas y simples.' : ''}
NO des la respuesta directa, da pistas.`,
            messages: [{ role:'user', content: userMsg }]
          })
        })
        const data  = await res.json()
        const reply = data.content?.[0]?.text || 'Pensá en lo que ya sabés 🧠'
        setMsgs(m => [...m, { role:'ai', text: reply }])
        await supabase.from('chat_logs').insert([
          { student_id: user.id, mission_id: id, role:'user', content: userMsg },
          { student_id: user.id, mission_id: id, role:'ai',  content: reply }
        ])
      } catch {
        setMsgs(m => [...m, { role:'ai', text:'Sin conexión 🧠 Razoná desde lo que ya sabés.' }])
      }
    } else {
      const hints = {
        hist: 'Pensá en el período histórico y los protagonistas.',
        math: 'Dibujá el problema y buscá el patrón.',
        sci:  'Recordá lo que observás en la naturaleza.',
        lang: 'Leé la oración en voz alta.',
      }
      setTimeout(() => {
        setMsgs(m => [...m, { role:'ai', text: `${hints[mission.subject] || 'Revisá el tema de la misión.'} 💡` }])
      }, 600)
    }
    setAiLoading(false)
  }

  if (!mission) return (
    <div className="flex items-center justify-center h-64 text-teal">Cargando misión...</div>
  )

  const step = mission.steps[stepIdx]

  if (done) return (
    <div className="max-w-md mx-auto px-4 py-16 text-center">
      <div className="text-6xl mb-4">🏆</div>
      <h2 className="text-2xl font-extrabold text-gold mb-2">¡MISIÓN COMPLETADA!</h2>
      <p className="text-gray-400 mb-6">{mission.title}</p>
      <div className="flex justify-center gap-4 mb-8">
        <div className="bg-teal/10 border border-teal/30 rounded-2xl px-4 py-3">
          <p className="text-teal font-bold text-lg">{Math.round(mission.xp * correct / mission.steps.length)} XP</p>
          <p className="text-xs text-gray-500">ganados</p>
        </div>
        <div className="bg-yellow-400/10 border border-yellow-400/30 rounded-2xl px-4 py-3">
          <p className="text-yellow-400 font-bold text-lg">{correct}/{mission.steps.length}</p>
          <p className="text-xs text-gray-500">correctas</p>
        </div>
      </div>
      <button onClick={() => navigate('/map')}
        className="px-8 py-3 bg-gradient-to-r from-teal to-violet rounded-2xl font-bold text-dark">
        ← Volver al Mapa
      </button>
    </div>
  )

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-4">
        <button onClick={() => navigate('/map')} className="text-gray-400 hover:text-white text-sm">← Mapa</button>
        <span className="text-xs text-gray-500">{stepIdx + 1} / {mission.steps.length}</span>
      </div>
      <h1 className="text-xl font-extrabold text-white mb-1">{mission.title}</h1>
      <p className="text-xs text-gray-500 mb-6">{mission.subtitle}</p>

      {/* Pregunta */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-5 mb-4">
        <p className="text-base font-semibold text-white mb-4">{step.q}</p>
        <div className="space-y-2">
          {step.opts.map((opt, i) => (
            <button key={i} onClick={() => answer(i)} disabled={answered}
              className={`w-full text-left px-4 py-3 rounded-xl border text-sm font-medium transition-all ${
                !answered
                  ? 'border-white/10 hover:border-teal/50 hover:bg-teal/5'
                  : i === step.ans
                    ? 'border-teal/60 bg-teal/15 text-teal'
                    : i === selected
                      ? 'border-red-400/60 bg-red-400/10 text-red-300'
                      : 'border-white/5 text-gray-600'
              }`}>
              {opt}
            </button>
          ))}
        </div>
        {answered && (
          <div className={`mt-3 text-sm font-semibold ${selected === step.ans ? 'text-teal' : 'text-red-300'}`}>
            {selected === step.ans ? '✓ ¡Correcto!' : `✗ La respuesta era: ${step.opts[step.ans]}`}
            <p className="text-gray-400 font-normal text-xs mt-1">💡 {step.hint}</p>
          </div>
        )}
      </div>

      <div className="flex gap-3">
        {answered && (
          <button onClick={next}
            className="flex-1 py-3 bg-gradient-to-r from-teal to-violet rounded-2xl font-bold text-dark text-sm">
            {stepIdx + 1 >= mission.steps.length ? '🏆 Completar' : 'Siguiente →'}
          </button>
        )}
        <button onClick={() => setChatOpen(c => !c)}
          className="px-4 py-3 bg-violet/20 border border-violet/40 rounded-2xl text-violet font-bold text-sm">
          🤖 Sofía
        </button>
      </div>

      {/* Chat Sofía */}
      {chatOpen && (
        <div className="mt-4 bg-white/3 border border-white/10 rounded-2xl overflow-hidden">
          <div className="p-3 border-b border-white/10 text-sm font-bold text-violet">🕵️ Sofía — Tutora IA</div>
          <div className="h-48 overflow-y-auto p-3 space-y-2">
            {msgs.map((m, i) => (
              <div key={i} className={`text-xs px-3 py-2 rounded-xl max-w-[85%] ${
                m.role === 'ai' ? 'bg-violet/20 text-violet' : 'bg-teal/20 text-teal ml-auto'
              }`}>{m.text}</div>
            ))}
            {aiLoading && <div className="text-xs text-gray-500 px-3 py-2">Sofía está pensando...</div>}
          </div>
          <form onSubmit={sendChat} className="flex border-t border-white/10">
            <input value={input} onChange={e => setInput(e.target.value)}
              placeholder="Preguntale algo a Sofía..."
              className="flex-1 bg-transparent px-3 py-2 text-xs text-white focus:outline-none placeholder-gray-600" />
            <button type="submit" className="px-3 py-2 text-teal text-sm font-bold">→</button>
          </form>
        </div>
      )}
    </div>
  )
}