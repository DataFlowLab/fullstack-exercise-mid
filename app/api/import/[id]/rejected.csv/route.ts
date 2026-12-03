import { json } from '@/lib/http'

export async function GET() {
  return json({ error: 'Not implemented' }, 501)
}
