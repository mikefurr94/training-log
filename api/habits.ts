import type { VercelRequest, VercelResponse } from '@vercel/node'
import { supabase } from './_lib/supabase.js'
import { requireSession } from './_lib/session.js'

// The habit tables are still keyed on athlete_id, so look it up from the
// signed-in user's Strava connection. Never trust an id sent by the client.
export default async function handler(req: VercelRequest, res: VercelResponse) {
  const userId = await requireSession(req, res)
  if (!userId) return

  const { data: conn, error: connError } = await supabase
    .from('strava_connections')
    .select('athlete_id')
    .eq('user_id', userId)
    .maybeSingle()
  if (connError) return res.status(500).json({ error: connError.message })
  if (!conn?.athlete_id) return res.status(409).json({ error: 'Connect Strava to sync habits' })
  const athleteId = conn.athlete_id
  const definitions = req.query.resource === 'definitions'

  if (req.method === 'GET') {
    if (definitions) {
      const { data, error } = await supabase
        .from('habit_definitions')
        .select('habits')
        .eq('athlete_id', athleteId)
        .maybeSingle()
      if (error) return res.status(500).json({ error: error.message })
      return res.status(200).json(data?.habits ?? [])
    }

    // Newest first, so a row cap can only ever cut off the oldest days
    const { data, error } = await supabase
      .from('habit_completions')
      .select('date, habit_ids')
      .eq('athlete_id', athleteId)
      .order('date', { ascending: false })
    if (error) return res.status(500).json({ error: error.message })
    return res.status(200).json(Object.fromEntries((data ?? []).map((r) => [r.date, r.habit_ids])))
  }

  if (req.method === 'POST') {
    const row = { athlete_id: athleteId, user_id: userId, updated_at: new Date().toISOString() }

    if (definitions) {
      const { habits } = req.body ?? {}
      if (!Array.isArray(habits)) return res.status(400).json({ error: 'Missing habits array' })
      const { error } = await supabase
        .from('habit_definitions')
        .upsert({ ...row, habits }, { onConflict: 'athlete_id' })
      if (error) return res.status(500).json({ error: error.message })
    } else {
      const { date, habit_ids } = req.body ?? {}
      if (!date || !Array.isArray(habit_ids)) return res.status(400).json({ error: 'Missing date or habit_ids' })
      const { error } = await supabase
        .from('habit_completions')
        .upsert({ ...row, date, habit_ids }, { onConflict: 'athlete_id,date' })
      if (error) return res.status(500).json({ error: error.message })
    }
    return res.status(200).json({ ok: true })
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
