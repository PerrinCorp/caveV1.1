// Edge Function : notify-wine-request (EMPLACEMENT, à brancher plus tard)
// Doit prévenir Benjamin par e-mail quand un abonné envoie une demande d'achat de vin.
// Pour l'instant, elle ne fait que vérifier la demande et répondre { sent: false } : AUCUN e-mail n'est envoyé.
//
// Pour la brancher :
// 1. choisir un service d'envoi (Resend, Postmark, SMTP…) et ajouter sa clé en secret ;
// 2. remplacer le bloc « À brancher » par l'envoi réel (destinataire : CONSEILLER_EMAIL) ;
// 3. déployer la fonction, puis définir VITE_NOTIFY_WINE_REQUESTS=true côté site.
// Variables : SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SITE_URL, CONSEILLER_EMAIL (à fournir).
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const SITE_URL = Deno.env.get('SITE_URL') ?? ''
const cors = {
  'Access-Control-Allow-Origin': SITE_URL || '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Vary': 'Origin',
}
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return json({ error: 'Méthode non permise' }, 405)

  let id = ''
  try { id = String((await req.json()).id ?? '') } catch { return json({ error: 'Requête invalide' }, 400) }
  if (!id) return json({ error: 'Demande manquante' }, 400)

  // L'appelant doit pouvoir lire la demande (RLS) : c'est son auteur ou le conseiller.
  const auth = req.headers.get('Authorization') ?? ''
  const asUser = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: auth } } })
  const { data: demande } = await asUser.from('wine_requests').select('id, budget, recherche, commune, delai, created_at, clients(prenom, nom, email)').eq('id', id).maybeSingle()
  if (!demande) return json({ error: 'Demande introuvable' }, 404)

  // ───── À brancher : envoi de l'e-mail à Benjamin (CONSEILLER_EMAIL) avec le contenu de la demande ─────
  return json({ sent: false, reason: 'Notification e-mail pas encore branchée.' })
})
