import { tavilySearch } from './tavily'
import { chatCompletion, FAST_MODEL } from './groq'
import { Source } from '@/types'

export interface ScrapedContent {
  rawContent: string
  sources: Source[]
  searchQuery: string
}

// SubAgent 01: Scrape internet for content
export async function subagent01_scrape(question: string): Promise<ScrapedContent> {
  // First, let the LLM refine the search query
  const searchQuery = await chatCompletion(
    [
      {
        role: 'system',
        content: 'You are a search query optimizer. Convert the user question into an optimal web search query. Return ONLY the search query, nothing else.',
      },
      { role: 'user', content: question },
    ],
    FAST_MODEL,
    100
  )

  const { rawContent, sources } = await tavilySearch(searchQuery.trim(), 8)
  return { rawContent, sources, searchQuery: searchQuery.trim() }
}

// SubAgent 02: Review content quality and provide feedback
export async function subagent02_review(
  question: string,
  content: ScrapedContent
): Promise<{ approved: boolean; feedback: string; refinedContent: string }> {
  const review = await chatCompletion([
    {
      role: 'system',
      content: `You are a content quality reviewer. Evaluate web-scraped content for:
1. Relevance to the question
2. Source credibility (prefer academic, news, official sources)
3. Content completeness
4. Any contradictions or misinformation

Respond in JSON format:
{
  "approved": true/false,
  "feedback": "brief feedback",
  "relevantExcerpts": "the most relevant portions of content to keep"
}`,
    },
    {
      role: 'user',
      content: `Question: ${question}\n\nScraped Content:\n${content.rawContent.slice(0, 6000)}`,
    },
  ])

  try {
    const parsed = JSON.parse(review.replace(/```json|```/g, '').trim())
    return {
      approved: parsed.approved ?? true,
      feedback: parsed.feedback ?? '',
      refinedContent: parsed.relevantExcerpts ?? content.rawContent,
    }
  } catch {
    return { approved: true, feedback: '', refinedContent: content.rawContent }
  }
}

// SubAgent 03: Summarize into final report (max ~1000 words)
export async function subagent03_summarize(
  question: string,
  content: string,
  sources: Source[]
): Promise<string> {
  const sourceList = sources
    .map((s, i) => `[${i + 1}] ${s.title} - ${s.url}`)
    .join('\n')

  const summary = await chatCompletion([
    {
      role: 'system',
      content: `You are an expert research summarizer. Create a comprehensive, well-structured summary report.

FORMAT RULES:
- Maximum 1000 words
- Use clear headings (##)
- Start with a brief "Overview" section (2-3 sentences)
- Include key findings, data points, and insights
- End with a "Key Takeaways" section (3-5 bullet points)
- Be factual, neutral, and informative
- Do NOT include source URLs in the body text (they are listed separately)`,
    },
    {
      role: 'user',
      content: `Research Question: ${question}

Content to summarize:
${content.slice(0, 8000)}

Available sources:
${sourceList}

Write the summary report now:`,
    },
  ])

  return summary
}

// Main agent: classify question into a topic
export async function classifyTopic(question: string): Promise<string> {
  const topic = await chatCompletion(
    [
      {
        role: 'system',
        content: `Classify the question into a broad topic category (2-4 words max).
Examples: "Artificial Intelligence", "Climate Change", "Global Economy", "Health & Medicine", "Space Exploration", "Cybersecurity", "Renewable Energy"
Return ONLY the topic name, nothing else.`,
      },
      { role: 'user', content: question },
    ],
    FAST_MODEL,
    30
  )
  return topic.trim()
}
