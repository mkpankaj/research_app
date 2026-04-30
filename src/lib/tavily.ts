import { Source } from '@/types'

interface TavilyResult {
  title: string
  url: string
  content: string
  score: number
}

interface TavilyResponse {
  results: TavilyResult[]
  answer?: string
}

export async function tavilySearch(query: string, maxResults = 8): Promise<{
  results: TavilyResult[]
  rawContent: string
  sources: Source[]
}> {
  const response = await fetch('https://api.tavily.com/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      api_key: process.env.TAVILY_API_KEY,
      query,
      search_depth: 'advanced',
      max_results: maxResults,
      include_answer: true,
      include_raw_content: false,
    }),
  })

  if (!response.ok) {
    throw new Error(`Tavily search failed: ${response.statusText}`)
  }

  const data: TavilyResponse = await response.json()

  const sources: Source[] = data.results.map((r) => ({
    title: r.title,
    url: r.url,
    snippet: r.content.slice(0, 300),
  }))

  const rawContent = data.results
    .map((r) => `### ${r.title}\nURL: ${r.url}\n\n${r.content}`)
    .join('\n\n---\n\n')

  return { results: data.results, rawContent, sources }
}
