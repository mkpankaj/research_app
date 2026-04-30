import { NextRequest, NextResponse } from 'next/server'
import { getReportByQuestionId } from '@/lib/db'

export async function GET(
  _req: NextRequest,
  { params }: { params: { questionId: string } }
) {
  try {
    const report = await getReportByQuestionId(params.questionId)
    if (!report) {
      return NextResponse.json({ error: 'Report not found' }, { status: 404 })
    }
    return NextResponse.json(report)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to fetch report'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
