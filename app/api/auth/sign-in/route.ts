import type { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { json } from '@/lib/http'

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null)
  const email = typeof body?.email === 'string' ? body.email.trim() : ''
  const password = typeof body?.password === 'string' ? body.password : ''

  if (!email || !password) {
    return json({ error: 'Email and password are required' }, 400)
  }

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })

  if (error || !data.user) {
    return json({ error: 'Invalid email or password' }, 401)
  }

  return json({ user: { id: data.user.id, email: data.user.email } })
}
