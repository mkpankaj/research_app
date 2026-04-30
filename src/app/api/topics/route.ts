import { NextResponse } from 'next/server'
import { getTopics } from '@/lib/db'

export async function GET() {
  try {
    const topics = await getTopics()
    return NextResponse.json(topics)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to fetch topics'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
