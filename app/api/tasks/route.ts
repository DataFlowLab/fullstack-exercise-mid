import type { NextRequest } from 'next/server'
import { createClient, getSessionUser } from '@/lib/supabase/server'
import { listTasks } from '@/lib/tasks'
import { validateTask } from '@/lib/validation'
import { json, serverError, unauthorized } from '@/lib/http'

export async function GET(request: NextRequest) {
  const supabase = await createClient()
  const user = await getSessionUser(supabase)
  if (!user) return unauthorized()

  const params = request.nextUrl.searchParams
  try {
    const tasks = await listTasks(supabase, {
      q: params.get('q') ?? undefined,
      status: params.get('status') ?? undefined,
      priority: params.get('priority') ?? undefined,
    })
    return json({ tasks })
  } catch (error) {
    return serverError(error)
  }
}

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const user = await getSessionUser(supabase)
  if (!user) return unauthorized()

  const body = await request.json().catch(() => null)
  if (!body || typeof body !== 'object') {
    return json({ errors: { body: 'Expected a JSON object' } }, 400)
  }

  const result = validateTask(body)
  if (!result.ok) return json({ errors: result.errors }, 400)

  const { data, error } = await supabase
    .from('tasks')
    .insert({ ...result.data, user_id: body.user_id ?? user.id })
    .select()
    .single()

  if (error) return serverError(error)
  return json({ task: data }, 201)
}
