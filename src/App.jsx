import { useState, useEffect, createContext, useContext } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { supabase } from './lib/supabase'
import Topbar from './components/Topbar'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import PlayerDashboard from './pages/PlayerDashboard'
import MasterDashboard from './pages/MasterDashboard'
import CharacterSheet from './pages/CharacterSheet'
import MasterCharacterSheet from './pages/MasterCharacterSheet'

export const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

function PercorsoProtetto({ children, ruoloRichiesto }) {
  const { user, profile, loading } = useAuth()
  if (loading) return <div className="loading"><div className="spinner"/><p>Caricamento in corso...</p></div>
  if (!user) return <Navigate to="/accedi" />
  if (ruoloRichiesto && profile?.role !== ruoloRichiesto) return <Navigate to="/" />
  return children
}

function RedirectHome() {
  const { user, profile, loading } = useAuth()
  if (loading) return <div className="loading"><div className="spinner"/><p>Caricamento in corso...</p></div>
  if (!user) return <Navigate to="/accedi" />
  if (profile?.role === 'master') return <Navigate to="/master" />
  return <Navigate to="/giocatore" />
}

export default function App() {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  async function caricaProfilo(userId) {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()
    setProfile(data)
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      if (session?.user) caricaProfilo(session.user.id).finally(() => setLoading(false))
      else setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_evento, session) => {
      setUser(session?.user ?? null)
      if (session?.user) caricaProfilo(session.user.id)
      else setProfile(null)
    })

    return () => subscription.unsubscribe()
  }, [])

  async function disconnetti() {
    await supabase.auth.signOut()
    setUser(null)
    setProfile(null)
  }

  return (
    <AuthContext.Provider value={{ user, profile, loading, disconnetti, ricaricaProfilo: () => user && caricaProfilo(user.id) }}>
      <BrowserRouter>
        <div className="app-layout">
          {user && <Topbar />}
          <main className="main-content">
            <Routes>
              <Route path="/" element={<RedirectHome />} />
              <Route path="/accedi" element={user ? <RedirectHome /> : <LoginPage />} />
              <Route path="/registrati" element={user ? <RedirectHome /> : <RegisterPage />} />
              <Route path="/giocatore" element={
                <PercorsoProtetto ruoloRichiesto="giocatore"><PlayerDashboard /></PercorsoProtetto>
              } />
              <Route path="/giocatore/scheda" element={
                <PercorsoProtetto ruoloRichiesto="giocatore"><CharacterSheet /></PercorsoProtetto>
              } />
              <Route path="/master" element={
                <PercorsoProtetto ruoloRichiesto="master"><MasterDashboard /></PercorsoProtetto>
              } />
              <Route path="/master/scheda/:playerId" element={
                <PercorsoProtetto ruoloRichiesto="master"><MasterCharacterSheet /></PercorsoProtetto>
              } />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </AuthContext.Provider>
  )
}
