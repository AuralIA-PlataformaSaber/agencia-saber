import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export default function TeacherPage() {
  const [students,     setStudents]     = useState([])
  const [missions,     setMissions]     = useState([])
  const [progress,     setProgress]     = useState([])
  const [tasks,        setTasks]        = useState([])
  const [activeTab,    setActiveTab]    = useState(0)
  const [taskMission,  setTaskMission]  = useState('')
  const [taskDate,     setTaskDate]     = useState('')
  const [taskCoins,    setTaskCoins]    = useState(50)
  const [taskStudent,  setTaskStudent]  = useState('')

  useEffect(() => { loadData() }, [])

  async function loadData() {
    const { data: s }  = await supabase.from('profiles').select('*').eq('role', 'student')
    const { data: ms } = await supabase.from('missions').select('*')
    const { data: pr } = await supabase.from('progress').select('*').eq('completed', true)
    const { data: tk } = await supabase
      .from('tasks')
      .select('*, missions(title), profiles!tasks_student_id_fkey(name)')
    setStudents(s  || [])
    setMissions(ms || [])
    setProgress(pr || [])
    setTasks(tk    || [])
    if (ms?.length) setTaskMission(ms[0].id)
  }

  async function createTask() {
    const { data: { user } } = await supabase.auth.getUser()
    await supabase.from('tasks').insert({
      teacher_id:  user.id,
      student_id:  taskStudent || null,
      mission_id:  taskMission,
      due_date:    taskDate    || null,
      bonus_coins: parseInt(taskCoins),
    })
    loadData()
    alert('¡Tarea asignada correctamente! ✓')
  }

  const TABS = ['📋 Clase', '✅ Tareas', '📊 Insights']

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-extrabold text-white mb-4">👩‍🏫 Panel Docente</h1>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        {TABS.map((t, i) => (
          <button key={i} onClick={() => setActiveTab(i)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              activeTab === i
                ? 'bg-teal/20 text-teal border border-teal/40'
                : 'bg-white/5 text-gray-400 hover:text-white'
            }`}>{t}
          </button>
        ))}
      </div>

      {/* Tab 0 — Progreso de clase */}
      {activeTab === 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-500 uppercase tracking-wider border-b border-white/10">
                <th className="pb-3 pr-4">Estudiante</th>
                <th className="pb-3 pr-4">Misiones</th>
                <th className="pb-3 pr-4">XP Total</th>
                <th className="pb-3">Precisión prom.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {students.map(s => {
                const sp  = progress.filter(p => p.student_id === s.id)
                const xp  = sp.reduce((a, p) => a + (p.xp_earned || 0), 0)
                const acc = sp.length
                  ? Math.round(sp.reduce((a, p) => a + (p.accuracy || 0), 0) / sp.length)
                  : 0
                return (
                  <tr key={s.id}>
                    <td className="py-3 pr-4 font-medium text-white">{s.name}</td>
                    <td className="py-3 pr-4 text-teal">{sp.length}</td>
                    <td className="py-3 pr-4 text-violet">⚡ {xp}</td>
                    <td className="py-3 text-gray-400">{acc}%</td>
                  </tr>
                )
              })}
              {students.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-8 text-gray-600 text-center text-sm">
                    No hay estudiantes registrados aún.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab 1 — Crear tarea */}
      {activeTab === 1 && (
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
            <h3 className="font-bold mb-4">➕ Asignar Tarea</h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-gray-400 uppercase">Misión</label>
                <select value={taskMission} onChange={e => setTaskMission(e.target.value)}
                  className="w-full mt-1 bg-[#0f1c35] border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none">
                  {missions.map(m => <option key={m.id} value={m.id}>{m.title}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-gray-400 uppercase">Estudiante</label>
                <select value={taskStudent} onChange={e => setTaskStudent(e.target.value)}
                  className="w-full mt-1 bg-[#0f1c35] border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none">
                  <option value="">Toda la clase</option>
                  {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-gray-400 uppercase">Fecha límite</label>
                <input type="date" value={taskDate} onChange={e => setTaskDate(e.target.value)}
                  className="w-full mt-1 bg-[#0f1c35] border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none" />
              </div>
              <div>
                <label className="text-xs text-gray-400 uppercase">Monedas bonus</label>
                <input type="number" value={taskCoins} onChange={e => setTaskCoins(e.target.value)}
                  min="0" max="500"
                  className="w-full mt-1 bg-[#0f1c35] border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none" />
              </div>
              <button onClick={createTask}
                className="w-full py-2.5 bg-gradient-to-r from-teal to-violet rounded-xl font-bold text-dark text-sm">
                📌 Asignar Tarea
              </button>
            </div>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
            <h3 className="font-bold mb-4">📋 Tareas Asignadas</h3>
            <div className="space-y-2">
              {tasks.length === 0 && (
                <p className="text-gray-600 text-sm">Sin tareas asignadas aún.</p>
              )}
              {tasks.map(t => (
                <div key={t.id} className="bg-white/3 rounded-xl px-3 py-2.5 text-sm">
                  <p className="font-medium text-white">{t.missions?.title}</p>
                  <p className="text-xs text-gray-500">
                    {t.profiles?.name || 'Toda la clase'} · {t.due_date || 'Sin fecha límite'}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2 — Insights */}
      {activeTab === 2 && (
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            { label:'Total estudiantes',    value: students.length, icon:'👥' },
            { label:'Misiones completadas', value: progress.length, icon:'✅' },
            { label:'Precisión promedio',
              value: progress.length
                ? `${Math.round(progress.reduce((a,p) => a + (p.accuracy||0), 0) / progress.length)}%`
                : '—',
              icon:'🎯'
            },
          ].map(s => (
            <div key={s.label} className="bg-white/5 border border-white/10 rounded-2xl p-5 text-center">
              <p className="text-3xl mb-2">{s.icon}</p>
              <p className="text-2xl font-bold text-white">{s.value}</p>
              <p className="text-xs text-gray-500 mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}