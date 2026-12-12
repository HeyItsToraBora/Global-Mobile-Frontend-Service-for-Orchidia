// API client for the Orchidia backend. Tokens live in the device's secure storage.
import * as SecureStore from 'expo-secure-store'

export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8080/api/v1'

export class ApiError extends Error {
  status
  code
  constructor(status, code, message) {
    super(message)
    this.status = status
    this.code = code
  }
}

const KEY = 'orchidia.session'
let session = null
const listeners = new Set()

export async function loadSession() {
  try {
    const raw = await SecureStore.getItemAsync(KEY)
    session = raw ? JSON.parse(raw) : null
  } catch {
    session = null
  }
  return session
}

export function getSession() {
  return session
}

export async function setSession(s) {
  session = s
  listeners.forEach((fn) => fn(s))
  try {
    if (s) await SecureStore.setItemAsync(KEY, JSON.stringify(s))
    else await SecureStore.deleteItemAsync(KEY)
  } catch {
    /* keep in memory if secure storage fails */
  }
}

export function onSessionChange(fn) {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

async function raw(method, path, body, token) {
  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`
  let res
  try {
    res = await fetch(API_URL + path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, 'network', 'Network error')
  }
  if (res.status === 204) return undefined
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = data.error
    throw new ApiError(res.status, err?.code ?? 'unknown', err?.message ?? 'Request failed')
  }
  return data
}

let refreshing = null

function refreshSession() {
  if (!session) return Promise.resolve(null)
  refreshing ??= raw('POST', '/auth/refresh', { refresh_token: session.refresh_token })
    .then(async (s) => {
      await setSession(s)
      return s
    })
    .catch(async () => {
      await setSession(null)
      return null
    })
    .finally(() => {
      refreshing = null
    })
  return refreshing
}

export async function api(method, path, body) {
  try {
    return await raw(method, path, body, session?.access_token)
  } catch (e) {
    if (e instanceof ApiError && e.status === 401 && session) {
      const s = await refreshSession()
      if (s) return raw(method, path, body, s.access_token)
    }
    throw e
  }
}

export function requestOtp(email) {
  return raw('POST', '/auth/otp/request', { email })
}

export async function verifyOtp(email, code) {
  const s = await raw('POST', '/auth/otp/verify', { email, code })
  await setSession(s)
  return s
}

export async function guardLogin(username, password) {
  const s = await raw('POST', '/auth/staff/login', { username, password })
  if (s.user.role !== 'guard') {
    await raw('POST', '/auth/logout', { refresh_token: s.refresh_token }).catch(() => {})
    throw new ApiError(403, 'forbidden', 'Not a guard account')
  }
  await setSession(s)
  return s
}

export async function logout() {
  const s = session
  await setSession(null)
  if (s) await raw('POST', '/auth/logout', { refresh_token: s.refresh_token }).catch(() => {})
}

export function myUnits() {
  return api('GET', '/me/units').then((r) => r.items)
}

// Public web address of the admin portal; guest links open its /g/<token> page.
export const WEB_URL = process.env.EXPO_PUBLIC_WEB_URL ?? 'http://localhost:5173'

// ---- Resident ----
export const myPass = () => api('GET', '/me/pass')
export const myInvitations = () => api('GET', '/me/invitations').then((r) => r.items)
export const createInvitation = (body) => api('POST', '/me/invitations', body)
export const revokeInvitation = (id) => api('DELETE', `/me/invitations/${id}`)
export const myInvoices = () => api('GET', '/me/invoices')
export const payInvoice = (id) => api('POST', `/me/invoices/${id}/pay`)
export const guestLink = (token) => `${WEB_URL}/g/${token}`

// ---- Guard ----
export const gates = () => api('GET', '/gates').then((r) => r.items)
export const scanCode = (code, gateId) => api('POST', '/scans', { code, gate_id: gateId })
export const lookupPeople = (q) => api('GET', `/guard/lookup?q=${encodeURIComponent(q)}`).then((r) => r.items)
export const manualEntry = (body) => api('POST', '/scans/manual', body)
