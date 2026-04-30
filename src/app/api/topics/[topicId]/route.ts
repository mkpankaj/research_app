import { NextRequest, NextResponse } from 'next/server'
import { getQuestionsByTopic } from '@/lib/db'

export async function GET(
  _req: NextRequest,
  { params }: { params: { topicId: string } }
) {
  try {
    const questions = await getQuestionsByTopic(params.topicId)
    return NextResponse.json(questions)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to fetch questions'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
