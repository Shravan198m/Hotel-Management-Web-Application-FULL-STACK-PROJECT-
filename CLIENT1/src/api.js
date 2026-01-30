// Central API helper
const API_BASE = import.meta.env.VITE_API_URL || '/api'

async function handleResponse(res) {
  if (res.ok) return res.json()
  const text = await res.text().catch(()=>null)
  throw new Error(text || res.statusText || 'API error')
}

export async function apiGet(path) {
  const res = await fetch(`${API_BASE}${path}`)
  return handleResponse(res)
}
export async function apiPost(path, body) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(body)
  })
  return handleResponse(res)
}
export async function apiPut(path, body) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'PUT',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(body)
  })
  return handleResponse(res)
}
export async function apiDelete(path) {
  const res = await fetch(`${API_BASE}${path}`, { method: 'DELETE' })
  return handleResponse(res)
}
