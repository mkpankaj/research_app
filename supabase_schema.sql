-- ============================================================
-- ResearchAI - Supabase Schema
-- Run this in Supabase SQL Editor
-- ============================================================

-- Enable pgvector extension for similarity search
CREATE EXTENSION IF NOT EXISTS vector;

-- ── Topics ──────────────────────────────────────────────────
CREATE TABLE topics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Questions ────────────────────────────────────────────────
CREATE TABLE questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  topic_id UUID REFERENCES topics(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  embedding VECTOR(768),  -- for pgvector similarity search (nomic-embed-text dim)
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Full-text search index
CREATE INDEX questions_fts_idx ON questions
  USING GIN (to_tsvector('english', question_text));

-- Vector similarity index
CREATE INDEX questions_embedding_idx ON questions
  USING ivfflat (embedding vector_cosine_ops)
  WITH (lists = 100);

-- ── Reports ──────────────────────────────────────────────────
CREATE TABLE reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id UUID REFERENCES questions(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  topic_id UUID REFERENCES topics(id) ON DELETE SET NULL,
  summary TEXT NOT NULL,
  sources JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── RPC: Vector similarity search ────────────────────────────
CREATE OR REPLACE FUNCTION match_questions(
  query_embedding VECTOR(768),
  match_threshold FLOAT DEFAULT 0.85,
  match_count INT DEFAULT 1
)
RETURNS TABLE (
  id UUID,
  question_text TEXT,
  similarity FLOAT
)
LANGUAGE sql STABLE
AS $$
  SELECT
    q.id,
    q.question_text,
    1 - (q.embedding <=> query_embedding) AS similarity
  FROM questions q
  WHERE q.embedding IS NOT NULL
    AND 1 - (q.embedding <=> query_embedding) > match_threshold
  ORDER BY similarity DESC
  LIMIT match_count;
$$;

-- ── Row Level Security (optional, for public read) ───────────
ALTER TABLE topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;

-- Allow service role full access (used by API routes)
CREATE POLICY "service_role_all" ON topics FOR ALL USING (true);
CREATE POLICY "service_role_all" ON questions FOR ALL USING (true);
CREATE POLICY "service_role_all" ON reports FOR ALL USING (true);
