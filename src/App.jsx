import React, { useEffect, useState } from 'react'
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import Login from './pages/Login.jsx'
import Dashboard from './pages/Dashboard.jsx'

export default function App(){
  const [token, setToken] = useState(()=> localStorage.getItem('auditoiso_token') || '')
  const [user, setUser] = useState(()=> {
    try { return JSON.parse(localStorage.getItem('auditoiso_user')||'null') } catch { return null }
  })

  useEffect(()=>{ token ? localStorage.setItem('auditoiso_token', token) : localStorage.removeItem('auditoiso_token') },[token])
  useEffect(()=>{ user ? localStorage.setItem('auditoiso_user', JSON.stringify(user)) : localStorage.removeItem('auditoiso_user') },[user])

  function onLogged(t,u){ setToken(t); setUser(u) }
  function logout(){ setToken(''); setUser(null) }

  return (
    <Routes>
      <Route path="/login" element={<Login onLogged={onLogged} />} />
      <Route path="/" element={ token ? <Dashboard token={token} user={user} onLogout={logout}/> : <Navigate to="/login" /> } />
      <Route path="*" element={<Navigate to={token?'/':'/login'} />} />
    </Routes>
  )
}
