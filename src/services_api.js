export const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/,'') || 'https://auditoiso-backend-v3.onrender.com/api'

export async function apiFetch(path, options = {}, token){
  const headers = Object.assign({'Content-Type':'application/json'}, options.headers||{})
  if (token) headers['Authorization'] = 'Bearer ' + token
  const res = await fetch(API_BASE + path, { ...options, headers })
  if (!res.ok){
    let msg = 'Error de red'
    try { const j = await res.json(); msg = j.error || j.message || msg } catch {}
    throw new Error(msg)
  }
  const ct = res.headers.get('content-type')||''
  return ct.includes('application/json') ? res.json() : res
}
