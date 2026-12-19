// Edge Function : send-contact
// Seul point d'entrée du formulaire de contact (la table n'accepte plus d'écriture directe, migration 0002).
// Contrôles côté serveur : champ piège, longueurs, format d'e-mail, 5 messages par heure et par adresse IP,
// et Cloudflare Turnstile si TURNSTILE_SECRET est défini.
// Variables requises : SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SITE_URL. Facultatives : TURNSTILE_SECRET, RATE_SALT.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const SITE_URL = Deno.env.get('SITE_URL') ?? ''
const cors = {
  'Access-Control-Allow-Origin': SITE_URL || '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Vary': 'Origin',
}
// Même liste que OBJETS_CONTACT (src/lib/acces.ts)
const OBJETS = ['Abonnement Ma cave', 'Inventaire sur place', 'Événement', 'Autre']
const MAX_PER_HOUR = 5

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return json({ error: 'Méthode non permise' }, 405)

  let body: Record<string, unknown>
  try { body = await req.json() } catch { return json({ error: 'Requête invalide' }, 400) }
  const s = (k: string) => (typeof body[k] === 'string' ? (body[k] as string).trim() : '')

  // Champ piège rempli : on répond comme si tout allait bien, sans rien enregistrer.
  if (s('site')) return json({ ok: true })

  const nom = s('nom'), email = s('email'), telephone = s('telephone'), objet = s('objet'), message = s('message')
  if (!nom || nom.length > 200) return json({ error: 'Indiquez votre nom.' }, 400)
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 320) return json({ error: 'Adresse e-mail invalide.' }, 400)
  if (telephone.length > 40) return json({ error: 'Numéro de téléphone trop long.' }, 400)
  if (!OBJETS.includes(objet)) return json({ error: 'Objet invalide.' }, 400)
  if (!message || message.length > 5000) return json({ error: 'Votre message doit faire entre 1 et 5 000 caractères.' }, 400)
  if (body.consentement !== true) return json({ error: 'Le consentement est requis.' }, 400)

  const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'inconnue'

  const turnstile = Deno.env.get('TURNSTILE_SECRET')
  if (turnstile) {
    const form = new FormData()
    form.append('secret', turnstile)
    form.append('response', s('captcha'))
    form.append('remoteip', ip)
    const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form })
    const v = await r.json().catch(() => ({ success: false }))
    if (!v.success) return json({ error: 'Vérification anti-robot échouée. Réessayez.' }, 400)
  }

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)

  const ipHash = await sha256(`${Deno.env.get('RATE_SALT') ?? 'ma-cave'}:${ip}`)
  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString()
  const { count } = await admin.from('contact_rate').select('id', { count: 'exact', head: true }).eq('ip_hash', ipHash).gte('created_at', since)
  if ((count ?? 0) >= MAX_PER_HOUR) return json({ error: 'Trop de messages envoyés. Réessayez dans une heure.' }, 429)
  await admin.from('contact_rate').insert({ ip_hash: ipHash })

  const { error } = await admin.from('contact_requests').insert({
    nom, email, telephone: telephone || null, objet, message, consentement: true,
  })
  if (error) return json({ error: 'Envoi impossible pour le moment.' }, 500)
  return json({ ok: true })
})

async function sha256(text: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })
}
