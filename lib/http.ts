import { NextResponse } from 'next/server'

export function json<T>(body: T, status = 200) {
  return NextResponse.json(body, { status })
}

export function unauthorized() {
  return json({ error: 'Not authenticated' }, 401)
}

export function notFound() {
  return json({ error: 'Not found' }, 404)
}

export function serverError(error: unknown) {
  console.error(error)
  const message = error instanceof Error ? error.message : (error as { message?: string })?.message
  return json({ error: message ?? 'Something went wrong' }, 500)
}
