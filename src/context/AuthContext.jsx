import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext({})

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      if (session?.user) fetchProfile(session.user.id)
      else setLoading(false)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      if (session?.user) fetchProfile(session.user.id)
      else { setProfile(null); setLoading(false) }
    })
    return () => subscription.unsubscribe()
  }, [])

  async function fetchProfile(userId) {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()
    setProfile(data)
    setLoading(false)
  }

  async function createProfile(userId, name, role, grade) {
    const { data } = await supabase
      .from('profiles')
      .insert({ id: userId, name, role, grade: role === 'student' ? grade : null, a11y_profile: 'default' })
      .select()
      .single()
    setProfile(data)
    return data
  }

  async function updateA11yProfile(a11yProfile) {
    if (!user) return
    await supabase.from('profiles').update({ a11y_profile: a11yProfile }).eq('id', user.id)
    setProfile(prev => ({ ...prev, a11y_profile: a11yProfile }))
  }

  return (
    <AuthContext.Provider value={{ user, profile, loading, updateA11yProfile, fetchProfile, createProfile }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)