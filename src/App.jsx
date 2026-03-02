import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import AurelScreen     from './pages/AurelScreen'
import AuthPage        from './pages/AuthPage'
import MapPage         from './pages/MapPage'
import MissionPage     from './pages/MissionPage'
import DashPage        from './pages/DashPage'
import TeacherPage     from './pages/TeacherPage'
import CompletarPerfil from './pages/CompletarPerfil'
import Layout          from './components/Layout'

function PrivateRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="flex items-center justify-center h-screen bg-darker text-teal text-xl">Cargando...</div>
  return user ? children : <Navigate to="/auth" />
}

export default function App() {
  const { user, profile, loading } = useAuth()

  if (loading) return <div className="flex items-center justify-center h-screen bg-darker text-teal text-xl">Cargando...</div>

  return (
    <Routes>
      <Route path="/" element={
        !user    ? <Navigate to="/auth" /> :
        !profile ? <Navigate to="/completar-perfil" /> :
        <Navigate to="/map" />
      }/>
      <Route path="/auth"             element={<AuthPage />} />
      <Route path="/completar-perfil" element={<PrivateRoute><CompletarPerfil /></PrivateRoute>} />
      <Route path="/aurel"            element={<PrivateRoute><AurelScreen /></PrivateRoute>} />
      <Route path="/map"              element={<PrivateRoute><Layout><MapPage /></Layout></PrivateRoute>} />
      <Route path="/mission/:id"      element={<PrivateRoute><Layout><MissionPage /></Layout></PrivateRoute>} />
      <Route path="/dash"             element={<PrivateRoute><Layout><DashPage /></Layout></PrivateRoute>} />
      <Route path="/teacher"          element={<PrivateRoute><Layout><TeacherPage /></Layout></PrivateRoute>} />
    </Routes>
  )
}