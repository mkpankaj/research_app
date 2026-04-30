import { getServiceClient } from './supabase'
import { Topic, Question, Report, Source } from '@/types'

// ── Topics ──────────────────────────────────────────────────────────────────

export async function getTopics(): Promise<Topic[]> {
  const db = getServiceClient()
  const { data, error } = await db
    .from('topics')
    .select('*')
    .order('name')
  if (error) throw error
  return data ?? []
}

export async function upsertTopic(name: string): Promise<Topic> {
  const db = getServiceClient()
  const slug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
  const { data, error } = await db
    .from('topics')
    .upsert({ name, slug }, { onConflict: 'slug' })
    .select()
    .single()
  if (error) throw error
  return data
}

// ── Questions ────────────────────────────────────────────────────────────────

export async function getQuestionsByTopic(topicId: string): Promise<Question[]> {
  const db = getServiceClient()
  const { data, error } = await db
    .from('questions')
    .select('*')
    .eq('topic_id', topicId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data ?? []
}

// ── Reports ──────────────────────────────────────────────────────────────────

export async function getReportByQuestionId(questionId: string): Promise<Report | null> {
  const db = getServiceClient()
  const { data, error } = await db
    .from('reports')
    .select('*')
    .eq('question_id', questionId)
    .single()
  if (error) return null
  return data
}

export async function saveReport(params: {
  questionText: string
  topicId: string
  summary: string
  sources: Source[]
  embedding: number[]
}): Promise<{ question: Question; report: Report }> {
  const db = getServiceClient()

  // Save question
  const { data: question, error: qErr } = await db
    .from('questions')
    .insert({
      topic_id: params.topicId,
      question_text: params.questionText,
      embedding: params.embedding.length > 0 ? JSON.stringify(params.embedding) : null,
    })
    .select()
    .single()
  if (qErr) throw qErr

  // Save report
  const { data: report, error: rErr } = await db
    .from('reports')
    .insert({
      question_id: question.id,
      question_text: params.questionText,
      topic_id: params.topicId,
      summary: params.summary,
      sources: params.sources,
    })
    .select()
    .single()
  if (rErr) throw rErr

  return { question, report }
}

// ── Similarity search ─────────────────────────────────────────────────────────

export async function findSimilarQuestion(
  questionText: string,
  embedding: number[]
): Promise<Report | null> {
  const db = getServiceClient()

  // If we have embeddings, use pgvector cosine similarity
  if (embedding.length > 0) {
    const { data, error } = await db.rpc('match_questions', {
      query_embedding: embedding,
      match_threshold: 0.85,
      match_count: 1,
    })
    if (!error && data?.length > 0) {
      return getReportByQuestionId(data[0].id)
    }
  }

  // Fallback: simple keyword text search
  const keywords = questionText
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, '')
    .split(' ')
    .filter((w) => w.length > 3)
    .slice(0, 5)

  if (keywords.length === 0) return null

  const { data, error } = await db
    .from('questions')
    .select('id, question_text')
    .textSearch('question_text', keywords.join(' | '), { type: 'websearch' })
    .limit(1)

  if (error || !data?.length) return null

  // Check similarity score loosely
  const match = data[0]
  const qLower = questionText.toLowerCase()
  const mLower = match.question_text.toLowerCase()
  const commonWords = keywords.filter((w) => mLower.includes(w))
  if (commonWords.length < Math.ceil(keywords.length * 0.6)) return null

  return getReportByQuestionId(match.id)
}

export async function getAllReports(): Promise<Report[]> {
  const db = getServiceClient()
  const { data, error } = await db
    .from('reports')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data ?? []
}
