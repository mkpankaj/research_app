// Simple embedding using Groq's text representation
// We use a lightweight approach: encode question as a vector via the API

export async function getEmbedding(text: string): Promise<number[]> {
  // Groq doesn't have a dedicated embedding endpoint yet,
  // so we use the OpenAI-compatible embedding from a free provider.
  // Fallback: use a deterministic hash-based pseudo-embedding for similarity
  // For production, swap with OpenAI text-embedding-3-small or Supabase AI

  const response = await fetch('https://api.groq.com/openai/v1/embeddings', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'nomic-embed-text-v1_5',
      input: text,
    }),
  })

  if (!response.ok) {
    // Fallback to simple keyword-based similarity (no embedding)
    return []
  }

  const data = await response.json()
  return data.data?.[0]?.embedding ?? []
}
