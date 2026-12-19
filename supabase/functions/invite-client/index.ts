// Edge Function : invite-client
// Seul moyen de créer un compte client (H-04). Appelée par le conseiller depuis le back-office.
// Variables requises : SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, SITE_URL
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const cors = {
  'Access-Control-Allow-Origin': Deno.env.get('SITE_URL') || '*',
  'Vary': 'Origin',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })

  const url = Deno.env.get('SUPABASE_URL')!
  const caller = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
  })
  const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)

  // Vérifie que l'appelant est administrateur.
  const { data: userData } = await caller.auth.getUser()
  if (!userData.user) return json({ error: 'Non authentifié' }, 401)
  const { data: profile } = await admin.from('profiles').select('role,statut').eq('id', userData.user.id).single()
  if (profile?.role !== 'admin' || profile?.statut === 'desactive') return json({ error: 'Accès refusé' }, 403)

  const { clientId } = await req.json()
  const { data: client } = await admin.from('clients').select('*').eq('id', clientId).single()
  if (!client) return json({ error: 'Client introuvable' }, 404)

  const { data, error } = await admin.auth.admin.inviteUserByEmail(client.email, {
    redirectTo: `${Deno.env.get('SITE_URL')}/activer`,
    data: { prenom: client.prenom, nom: client.nom },
  })
  if (error) return json({ error: error.message }, 400)

  await admin.from('clients').update({ user_id: data.user.id }).eq('id', clientId)
  await admin.from('profiles').upsert({
    id: data.user.id, role: 'client', prenom: client.prenom, nom: client.nom, statut: 'invite',
  })
  return json({ ok: true })
})

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })
}
