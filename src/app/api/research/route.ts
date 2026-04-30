import { NextRequest, NextResponse } from 'next/server'
import {
  subagent01_scrape,
  subagent02_review,
  subagent03_summarize,
  classifyTopic,
} from '@/lib/agents'
import { findSimilarQuestion, upsertTopic, saveReport } from '@/lib/db'
import { getEmbedding } from '@/lib/embeddings'
import { Source } from '@/types'

export const maxDuration = 60 // Vercel function timeout

export async function POST(req: NextRequest) {
  const encoder = new TextEncoder()

  const stream = new TransformStream()
  const writer = stream.writable.getWriter()

  const send = async (data: object) => {
    await writer.write(encoder.encode(`data: ${JSON.stringify(data)}\n\n`))
  }

  // Run the pipeline in the background
  ;(async () => {
    try {
      const { question } = await req.json()
      if (!question?.trim()) {
        await send({ error: 'Question is required' })
        await writer.close()
        return
      }

      // Step 1: Check cache via similarity search
      await send({ stage: 'searching', message: 'Checking knowledge base for similar questions...' })
      const embedding = await getEmbedding(question).catch(() => [])
      const cached = await findSimilarQuestion(question, embedding)

      if (cached) {
        await send({
          stage: 'done',
          fromCache: true,
          result: {
            question: cached.question_text,
            summary: cached.summary,
            sources: cached.sources,
            topic: '',
            fromCache: true,
          },
        })
        await writer.close()
        return
      }

      // Step 2: SubAgent 01 - Scrape
      await send({ stage: 'searching', message: 'Searching verified sources across the web...' })
      const scraped = await subagent01_scrape(question)

      // Step 3: SubAgent 02 - Review
      await send({ stage: 'reviewing', message: 'Reviewing and validating content quality...' })
      const reviewed = await subagent02_review(question, scraped)

      // Step 4: SubAgent 03 - Summarize
      await send({ stage: 'summarizing', message: 'Generating structured summary report...' })
      const summary = await subagent03_summarize(
        question,
        reviewed.refinedContent,
        scraped.sources
      )

      // Step 5: Classify & Save
      await send({ stage: 'saving', message: 'Classifying topic and saving to knowledge base...' })
      const topicName = await classifyTopic(question)
      const topic = await upsertTopic(topicName)
      await saveReport({
        questionText: question,
        topicId: topic.id,
        summary,
        sources: scraped.sources as Source[],
        embedding,
      })

      await send({
        stage: 'done',
        fromCache: false,
        result: {
          question,
          summary,
          sources: scraped.sources,
          topic: topicName,
          fromCache: false,
        },
      })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error'
      await send({ stage: 'error', message })
    } finally {
      await writer.close()
    }
  })()

  return new NextResponse(stream.readable, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  })
}
