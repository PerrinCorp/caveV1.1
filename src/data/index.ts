import { demoRemote } from './demo'
import { supabaseConfigured, supabaseRemote } from './supabase'
import type { Remote } from './remote'

export const remote: Remote = supabaseConfigured ? supabaseRemote : demoRemote
export const isDemo = remote.mode === 'demo'
