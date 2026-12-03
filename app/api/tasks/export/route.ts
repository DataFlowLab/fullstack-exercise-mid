import { createClient, getSessionUser } from '@/lib/supabase/server'
import { listTasks } from '@/lib/tasks'
import { serverError, unauthorized } from '@/lib/http'
import { EXPORT_FORMAT } from '@/lib/types'

export async function GET() {
  const supabase = await createClient()
  const user = await getSessionUser(supabase)
  if (!user) return unauthorized()

  try {
    const tasks = await listTasks(supabase, {})
    return new Response(JSON.stringify({ format: EXPORT_FORMAT, exportedAt: new Date().toISOString(), tasks }, null, 2), {
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': 'attachment; filename="tasks.json"',
      },
    })
  } catch (error) {
    return serverError(error)
  }
}
