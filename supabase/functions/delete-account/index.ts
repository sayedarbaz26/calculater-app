import { createClient } from 'npm:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return Response.json({ error: 'Method not allowed' }, { status: 405, headers: corsHeaders })

  const url = Deno.env.get('SUPABASE_URL')
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY')
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  const authorization = req.headers.get('Authorization')
  if (!url || !anonKey || !serviceRoleKey || !authorization) {
    return Response.json({ error: 'Account deletion is not configured.' }, { status: 503, headers: corsHeaders })
  }

  const caller = createClient(url, anonKey, { global: { headers: { Authorization: authorization } } })
  const { data: { user }, error: authError } = await caller.auth.getUser()
  if (authError || !user) return Response.json({ error: 'A valid signed-in session is required.' }, { status: 401, headers: corsHeaders })

  const admin = createClient(url, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } })
  // Remove referencing rows before categories to respect their RESTRICT foreign key.
  for (const table of ['transactions', 'budgets', 'projects', 'categories', 'profiles']) {
    const column = table === 'profiles' ? 'id' : 'user_id'
    const { error } = await admin.from(table).delete().eq(column, user.id)
    if (error) return Response.json({ error: `Could not remove account data (${table}).` }, { status: 500, headers: corsHeaders })
  }
  const { error: deleteError } = await admin.auth.admin.deleteUser(user.id)
  if (deleteError) return Response.json({ error: 'Could not remove the authentication account.' }, { status: 500, headers: corsHeaders })
  return Response.json({ deleted: true }, { status: 200, headers: corsHeaders })
})
