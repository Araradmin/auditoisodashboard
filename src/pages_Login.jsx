import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiFetch } from '../services/api'

export default function Login({ onLogged }){
  const [email, setEmail] = useState('admin@example.com')
  const [password, setPassword] = useState('password')
  const [loading, setLoading] = useState(false)
  const nav = useNavigate()

  async function submit(e){
    e.preventDefault()
    try{
      setLoading(true)
      const data = await apiFetch('/auth/login', { method:'POST', body: JSON.stringify({ email, password }) })
      onLogged(data.token, data.user)
      nav('/')
    }catch(err){ alert(err.message) } finally{ setLoading(false) }
  }

  return (
    <div className="container" style={{display:'grid',placeItems:'center',minHeight:'100vh'}}>
      <form className="card" onSubmit={submit} style={{width:380}}>
        <div className="brand" style={{marginBottom:12}}>
          <div className="logo"></div>
          <div>
            <h1 className="title">AuditoIso Dashboard</h1>
            <p className="subtitle">Accede con tu cuenta</p>
          </div>
        </div>
        <div style={{marginBottom:10}}>
          <label style={{fontSize:12,display:'block'}}>Email</label>
          <input className="input" value={email} onChange={e=>setEmail(e.target.value)} />
        </div>
        <div style={{marginBottom:14}}>
          <label style={{fontSize:12,display:'block'}}>Contraseña</label>
          <input className="input" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        </div>
        <button className="btn btn-primary" disabled={loading} style={{width:'100%'}}>
          {loading ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </div>
  )
}
