import Groq from 'groq-sdk'

export const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
})

export const MODEL = 'llama-3.3-70b-versatile'
export const FAST_MODEL = 'llama-3.1-8b-instant'

export async function chatCompletion(
  messages: { role: 'system' | 'user' | 'assistant'; content: string }[],
  model = MODEL,
  maxTokens = 2000
): Promise<string> {
  const response = await groq.chat.completions.create({
    model,
    messages,
    max_tokens: maxTokens,
    temperature: 0.3,
  })
  return response.choices[0]?.message?.content ?? ''
}
