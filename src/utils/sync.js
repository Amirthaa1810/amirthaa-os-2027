import { createClient } from '@supabase/supabase-js'
import schemaSql from '../../supabase/schema.sql?raw'

export const SYNC_CONFIG_KEY = 'amirthaa-os-2027-sync-config'
export const SYNC_AUTH_KEY = 'amirthaa-os-2027-sync-auth'
export const TABLE_NAME = 'dashboards'
export const SCHEMA_SQL = schemaSql

export function normalizeSupabaseUrl(raw) {
  let url = String(raw || '').trim().replace(/\/+$/, '')
  url = url.replace(/\/(rest\/v1|auth\/v1|storage\/v1|realtime\/v1|functions\/v1)$/i, '')
  if (!/^https:\/\/[a-z0-9.-]+$/i.test(url)) return ''
  return url
}

export function loadSyncConfig() {
  try {
    const raw = localStorage.getItem(SYNC_CONFIG_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    const url = normalizeSupabaseUrl(parsed?.url)
    const anonKey = String(parsed?.anonKey || '').trim()
    if (!url || !anonKey) return null
    return {
      url,
      anonKey,
      enabled: parsed?.enabled !== false,
      lastSyncedAt: String(parsed?.lastSyncedAt || ''),
      email: String(parsed?.email || ''),
    }
  } catch {
    return null
  }
}

export function saveSyncConfig(config) {
  try {
    localStorage.setItem(SYNC_CONFIG_KEY, JSON.stringify(config))
  } catch {
    /* ignore quota errors */
  }
}

export function clearSyncConfig() {
  try {
    localStorage.removeItem(SYNC_CONFIG_KEY)
    localStorage.removeItem(SYNC_AUTH_KEY)
  } catch {
    /* ignore */
  }
}

export function createSyncClient(config) {
  return createClient(config.url, config.anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
      storageKey: SYNC_AUTH_KEY,
    },
  })
}
