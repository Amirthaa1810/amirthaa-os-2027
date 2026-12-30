import { useCallback, useEffect, useRef, useState } from 'react'
import { hydrate } from '../utils/hydrate'
import {
  TABLE_NAME,
  clearSyncConfig,
  createSyncClient,
  loadSyncConfig,
  normalizeSupabaseUrl,
  saveSyncConfig,
} from '../utils/sync'

export function useCloudSync({ data, commit, notify }) {
  const [config, setConfig] = useState(loadSyncConfig)
  const [user, setUser] = useState(null)
  const [status, setStatus] = useState(() => (loadSyncConfig() ? 'signed-out' : 'off'))
  const [message, setMessage] = useState('')
  const [lastSyncedAt, setLastSyncedAt] = useState('')

  const configRef = useRef(config)
  const userRef = useRef(null)
  const clientRef = useRef(null)
  const lastSyncedMsRef = useRef(Date.parse(config?.lastSyncedAt || '') || 0)
  const pushTimerRef = useRef(null)
  const pushingRef = useRef(false)
  const pendingPushRef = useRef(false)
  const skipNextLocalPushRef = useRef(false)
  const pushRemoteRef = useRef(null)
  const pullRemoteRef = useRef(null)

  const persistConfig = useCallback((next) => {
    configRef.current = next
    saveSyncConfig(next)
    setConfig(next)
  }, [])

  const setLastSynced = useCallback((stamp) => {
    const value = stamp || ''
    lastSyncedMsRef.current = Date.parse(value) || 0
    setLastSyncedAt(value)
    if (configRef.current) persistConfig({ ...configRef.current, lastSyncedAt: value })
  }, [persistConfig])

  const pushRemote = useCallback(async () => {
    const client = clientRef.current
    const currentUser = userRef.current
    if (!client || !currentUser) return
    if (pushingRef.current) {
      pendingPushRef.current = true
      return
    }
    pushingRef.current = true
    setStatus('syncing')
    try {
      const { data: row, error } = await client
        .from(TABLE_NAME)
        .upsert({ user_id: currentUser.id, data }, { onConflict: 'user_id' })
        .select('updated_at')
        .single()
      if (error) throw error
      let stamp = row?.updated_at
      if (!stamp) {
        const fresh = await client.from(TABLE_NAME).select('updated_at').eq('user_id', currentUser.id).maybeSingle()
        if (fresh.error) throw fresh.error
        stamp = fresh.data?.updated_at || new Date().toISOString()
      }
      setLastSynced(stamp)
      setStatus('synced')
      setMessage('')
    } catch (err) {
      setStatus('error')
      setMessage(err?.message || 'Could not reach the sync server.')
      notify('Cloud sync failed — your changes are still saved on this device.', 'error')
    } finally {
      pushingRef.current = false
      if (pendingPushRef.current) {
        pendingPushRef.current = false
        pushRemoteRef.current?.()
      }
    }
  }, [data, notify, setLastSynced])

  const pullRemote = useCallback(async ({ initial = false } = {}) => {
    const client = clientRef.current
    const currentUser = userRef.current
    if (!client || !currentUser) return
    if (!initial && (pushTimerRef.current || pushingRef.current || pendingPushRef.current)) return
    try {
      const { data: row, error } = await client
        .from(TABLE_NAME)
        .select('data, updated_at')
        .eq('user_id', currentUser.id)
        .maybeSingle()
      if (error) throw error
      if (!row) {
        if (initial || !lastSyncedMsRef.current) await pushRemote()
        else setStatus('synced')
        return
      }
      const remoteMs = Date.parse(row.updated_at) || 0
      if (remoteMs > lastSyncedMsRef.current) {
        const next = hydrate(row.data)
        setLastSynced(row.updated_at)
        if (JSON.stringify(next) !== JSON.stringify(data)) {
          skipNextLocalPushRef.current = true
          commit(next)
        }
      } else if (initial || remoteMs < lastSyncedMsRef.current) {
        await pushRemote()
      }
      setStatus('synced')
      setMessage('')
    } catch (err) {
      setStatus('error')
      setMessage(err?.message || 'Could not reach the sync server.')
    }
  }, [commit, data, pushRemote, setLastSynced])

  useEffect(() => {
    pushRemoteRef.current = pushRemote
  }, [pushRemote])

  useEffect(() => {
    pullRemoteRef.current = pullRemote
  }, [pullRemote])

  useEffect(() => {
    let active = true
    let unsubscribe = null
    const connect = async () => {
      await Promise.resolve()
      const current = configRef.current
      if (!current?.url || !current?.anonKey) {
        clientRef.current = null
        setUser(null)
        setStatus('off')
        return
      }
      let client
      try {
        client = createSyncClient(current)
      } catch {
        if (active) {
          setStatus('error')
          setMessage('Invalid Supabase project URL or anon key.')
        }
        return
      }
      clientRef.current = client
      const { data: sessionData } = await client.auth.getSession()
      if (!active) return
      setUser(sessionData?.session?.user || null)
      const { data: subscription } = client.auth.onAuthStateChange((_event, session) => {
        if (active) setUser(session?.user || null)
      })
      unsubscribe = subscription.subscription.unsubscribe
    }
    connect().catch(() => {
      if (active) setStatus('error')
    })
    return () => {
      active = false
      unsubscribe?.()
      clientRef.current = null
    }
  }, [config?.url, config?.anonKey])

  useEffect(() => {
    userRef.current = user
    if (!user) {
      setStatus(configRef.current ? 'signed-out' : 'off')
      return
    }
    if (configRef.current && configRef.current.syncUserId !== user.id) {
      persistConfig({ ...configRef.current, syncUserId: user.id, email: user.email || '' })
      lastSyncedMsRef.current = 0
      setLastSyncedAt('')
    }
    let active = true
    pullRemoteRef.current?.({ initial: true }).then(() => {
      if (active) setStatus((prev) => (prev === 'syncing' ? 'synced' : prev))
    })
    return () => { active = false }
  }, [user, persistConfig])

  useEffect(() => {
    if (!user || !config?.enabled) return
    if (skipNextLocalPushRef.current) {
      skipNextLocalPushRef.current = false
      return
    }
    if (pushTimerRef.current) clearTimeout(pushTimerRef.current)
    pushTimerRef.current = setTimeout(() => {
      pushTimerRef.current = null
      pushRemoteRef.current?.()
    }, 900)
    return () => {
      if (pushTimerRef.current) {
        clearTimeout(pushTimerRef.current)
        pushTimerRef.current = null
      }
    }
  }, [data, user, config?.enabled])

  useEffect(() => {
    if (!user || !config?.enabled) return
    const poll = () => {
      if (document.visibilityState === 'visible') pullRemoteRef.current?.()
    }
    const timer = setInterval(poll, 8000)
    window.addEventListener('focus', poll)
    document.addEventListener('visibilitychange', poll)
    return () => {
      clearInterval(timer)
      window.removeEventListener('focus', poll)
      document.removeEventListener('visibilitychange', poll)
    }
  }, [user, config?.enabled])

  const configure = useCallback(async (url, anonKey) => {
    const normalized = normalizeSupabaseUrl(url)
    const key = String(anonKey || '').trim()
    if (!normalized || !key) throw new Error('Enter a valid https:// Project URL and anon public key.')
    const next = { url: normalized, anonKey: key, enabled: true, lastSyncedAt: '', syncUserId: '', email: '' }
    if (clientRef.current) await clientRef.current.auth.signOut().catch(() => {})
    persistConfig(next)
    setUser(null)
    lastSyncedMsRef.current = 0
    setLastSyncedAt('')
    setStatus('signed-out')
    setMessage('')
    notify('Sync details saved. Sign in below to connect both devices.')
  }, [notify, persistConfig])

  const disconnect = useCallback(async () => {
    if (clientRef.current) await clientRef.current.auth.signOut().catch(() => {})
    clearSyncConfig()
    configRef.current = null
    clientRef.current = null
    lastSyncedMsRef.current = 0
    setConfig(null)
    setUser(null)
    setLastSyncedAt('')
    setStatus('off')
    setMessage('')
    notify('Cloud sync disconnected. Your local data is untouched.')
  }, [notify])

  const signIn = useCallback(async (email, password) => {
    const client = clientRef.current
    if (!client) throw new Error('Save your Project URL and anon key first.')
    const { error } = await client.auth.signInWithPassword({ email: String(email || '').trim(), password })
    if (error) throw error
    setMessage('')
    notify('Signed in — syncing your dashboard.')
  }, [notify])

  const signUp = useCallback(async (email, password) => {
    const client = clientRef.current
    if (!client) throw new Error('Save your Project URL and anon key first.')
    const { data, error } = await client.auth.signUp({ email: String(email || '').trim(), password })
    if (error) throw error
    if (!data?.session) {
      setStatus('signed-out')
      setMessage('Account created. Open the confirmation link in your email, then sign in on both devices.')
      return { needsConfirmation: true }
    }
    setMessage('')
    notify('Account created — syncing your dashboard.')
    return { needsConfirmation: false }
  }, [notify])

  const signOut = useCallback(async () => {
    if (clientRef.current) await clientRef.current.auth.signOut().catch(() => {})
    setUser(null)
    setStatus('signed-out')
    setMessage('')
    notify('Signed out of cloud sync.')
  }, [notify])

  const syncNow = useCallback(async () => {
    if (!userRef.current) return
    if (pushTimerRef.current) {
      clearTimeout(pushTimerRef.current)
      pushTimerRef.current = null
      await pushRemoteRef.current?.()
    }
    setStatus('syncing')
    await pullRemoteRef.current?.({ initial: true })
  }, [])

  return {
    status,
    message,
    config,
    email: user?.email || config?.email || '',
    lastSyncedAt,
    configure,
    disconnect,
    signIn,
    signUp,
    signOut,
    syncNow,
  }
}
