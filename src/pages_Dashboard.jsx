import React, { useEffect, useMemo, useState } from 'react'
import { apiFetch, API_BASE } from '../services/api'
import { Bar, Doughnut } from 'react-chartjs-2'
import { Chart, ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js'
Chart.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend)

function Header({ user, onLogout }){
  return (
    <div className="header">
      <div className="brand">
        <div className="logo"></div>
        <div>
          <h1 className="title">AuditoIso Dashboard</h1>
          <p className="subtitle">Auditorías ISO 9001 / 14001 · Admin</p>
        </div>
      </div>
      <div className="row">
        <span className="badge">{user?.email || ''}</span>
        <button className="btn btn-primary" onClick={onLogout}>Salir</button>
      </div>
    </div>
  )
}

export default function Dashboard({ token, user, onLogout }){
  const [audits, setAudits] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function load(){
    try{
      setLoading(true); setError('')
      // Nota: en backend v3, GET /api/audits devuelve todas si el role es admin
      const data = await apiFetch('/audits', {}, token)
      setAudits(data)
    }catch(e){ setError(e.message||'Error'); } finally { setLoading(false) }
  }
  useEffect(()=>{ load() },[])

  const totals = useMemo(()=>{
    const byStd = { 'ISO 9001':0, 'ISO 14001':0 }
    let avg = 0
    audits.forEach(a => {
      if (a.standard && byStd[a.standard] !== undefined) byStd[a.standard]++
      if (typeof a.score === 'number') avg += a.score
    })
    const count = audits.length || 1
    return {
      total: audits.length,
      byStd,
      avg: Math.round((avg / count)*100)/100
    }
  }, [audits])

  const barData = {
    labels: ['ISO 9001', 'ISO 14001'],
    datasets: [{ label: 'Auditorías', data: [totals.byStd['ISO 9001']||0, totals.byStd['ISO 14001']||0] }]
  }
  const donutData = {
    labels: ['≤60%', '61-80%', '81-100%'],
    datasets: [{
      data: [
        audits.filter(a=> (a.score||0) <= 60).length,
        audits.filter(a=> (a.score||0) >60 && a.score<=80).length,
        audits.filter(a=> (a.score||0) >80).length
      ]
    }]
  }

  async function removeAudit(id){
    if (!confirm('¿Eliminar esta auditoría?')) return
    try{
      // backend v3: DELETE /api/admin/audits/:id (requiere admin)
      await apiFetch(`/admin/audits/${id}`, { method:'DELETE' }, token)
      setAudits(prev => prev.filter(a => a._id !== id))
    }catch(e){ alert(e.message) }
  }

  const isAdmin = user?.role === 'admin'

  return (
    <div className="container">
      <div className="card">
        <Header user={user} onLogout={onLogout} />
        {!isAdmin && <div className="card" style={{marginBottom:12}}>
          <b>Solo administradores:</b> este panel muestra todas las auditorías. Inicia sesión con un usuario admin.
        </div>}

        {loading && <div className="item-meta">Cargando…</div>}
        {error && <div className="item-meta" style={{color:'#b91c1c'}}>Error: {error}</div>}

        {!loading && !error && (
          <>
            <div className="row" style={{marginBottom:12}}>
              <div className="card card-stat">
                <div className="subtitle">Total auditorías</div>
                <div className="stat-number">{totals.total}</div>
              </div>
              <div className="card card-stat">
                <div className="subtitle">Promedio de puntaje</div>
                <div className="stat-number">{isNaN(totals.avg) ? 0 : totals.avg}%</div>
              </div>
              <div className="card card-stat">
                <div className="subtitle">Backend</div>
                <div className="stat-number" style={{fontSize:16}}>{API_BASE.replace('/api','')}</div>
              </div>
            </div>

            <div className="row" style={{alignItems:'stretch'}}>
              <div className="card" style={{flex:'1 1 460px'}}>
                <h3 style={{marginTop:0}}>Auditorías por norma</h3>
                <Bar data={barData}/>
              </div>
              <div className="card" style={{flex:'1 1 320px'}}>
                <h3 style={{marginTop:0}}>Distribución por puntaje</h3>
                <Doughnut data={donutData}/>
              </div>
            </div>

            <div className="card" style={{marginTop:16}}>
              <h3 style={{marginTop:0}}>Listado de auditorías</h3>
              {audits.length===0 ? <div className="subtitle">No hay auditorías cargadas.</div> : (
                <div style={{overflowX:'auto'}}>
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Nombre/ID</th>
                        <th>Norma</th>
                        <th>Fecha</th>
                        <th>Puntaje</th>
                        <th style={{textAlign:'right'}}>Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {audits.map(a => (
                        <tr key={a._id}>
                          <td>{a.name || a._id}</td>
                          <td>{a.standard}</td>
                          <td>{new Date(a.date || a.createdAt).toLocaleString()}</td>
                          <td>{typeof a.score==='number' ? `${a.score}%` : '-'}</td>
                          <td style={{textAlign:'right'}}>
                            {isAdmin && <button className="btn btn-danger" onClick={()=>removeAudit(a._id)}>Eliminar</button>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
