import type { NextRequest } from 'next/server'
import { createClient, getSessionUser } from '@/lib/supabase/server'
import { validateTask } from '@/lib/validation'
import { json, notFound, serverError, unauthorized } from '@/lib/http'

type Params = { params: Promise<{ id: string }> }

export async function PATCH(request: NextRequest, { params }: Params) {
  const { id } = await params
  const supabase = await createClient()
  const user = await getSessionUser(supabase)
  if (!user) return unauthorized()

  const { data: ownerId, error: ownerError } = await supabase.rpc('task_owner', { task_id: id })
  if (ownerError || !ownerId) return notFound()
  if (ownerId !== user.id) return json({ error: 'You do not have access to this task' }, 403)

  const body = await request.json().catch(() => null)
  if (!body || typeof body !== 'object') {
    return json({ errors: { body: 'Expected a JSON object' } }, 400)
  }

  const result = validateTask(body, { partial: true })
  if (!result.ok) return json({ errors: result.errors }, 400)

  const { data, error } = await supabase
    .from('tasks')
    .update(result.data)
    .eq('id', id)
    .select()
    .single()

  if (error) return serverError(error)
  return json({ task: data })
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const { id } = await params
  const supabase = await createClient()
  const user = await getSessionUser(supabase)
  if (!user) return unauthorized()

  const { data, error } = await supabase
    .from('tasks')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id)
    .is('deleted_at', null)
    .select('id')

  if (error) return serverError(error)
  if (!data || data.length === 0) return notFound()
  return new Response(null, { status: 204 })
}
