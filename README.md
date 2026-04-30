# ResearchAI 🔍

A multi-agent AI research assistant that scrapes the internet, reviews content, and delivers concise summary reports.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 + React + TypeScript + Tailwind CSS |
| Backend | Next.js API Routes |
| AI Agents | Groq API + LLaMA 3 70B (free) |
| Web Search | Tavily API (free tier) |
| Database | Supabase (Postgres + pgvector) |
| Deployment | Vercel |

## Architecture

```
User Question
     │
     ▼
Main Agent ──► Similarity Search (pgvector)
     │              │
     │         [Cache Hit] ──► Return cached report
     │
     ▼
SubAgent 01 (Scraper)
  └─ Optimizes search query
  └─ Calls Tavily API → 8 web sources
     │
     ▼
SubAgent 02 (Reviewer)
  └─ Validates source credibility
  └─ Filters relevant content
     │
     ▼
SubAgent 03 (Summarizer)
  └─ Generates ≤1000 word report
  └─ Structured markdown format
     │
     ▼
Main Agent
  └─ Classifies topic
  └─ Stores in Supabase
  └─ Streams result to UI
```

## Setup Guide

### 1. Get Free API Keys

| Service | URL | Free Tier |
|---|---|---|
| Groq | https://console.groq.com | Generous free tier |
| Tavily | https://tavily.com | 1,000 searches/month |
| Supabase | https://supabase.com | 500MB database, free |

### 2. Set Up Supabase Database

1. Create a new Supabase project at https://supabase.com
2. Go to **SQL Editor** in your dashboard
3. Copy and run the contents of `supabase_schema.sql`
4. Note your **Project URL** and **API keys** from Settings → API

### 3. Configure Environment Variables

Copy `.env.local.example` to `.env.local` and fill in your keys:

```bash
cp .env.local.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
GROQ_API_KEY=gsk_...
TAVILY_API_KEY=tvly-...
```

### 4. Run Locally

```bash
npm install
npm run dev
```

Visit http://localhost:3000

### 5. Deploy to Vercel

```bash
npm install -g vercel
vercel
```

Add environment variables in Vercel dashboard → Settings → Environment Variables.

## Features

- **Multi-agent pipeline** — scrape → review → summarize
- **Similarity search** — avoids re-researching the same question
- **Topic classification** — auto-organizes questions by subject
- **Streamed responses** — real-time progress via SSE
- **Mobile responsive** — works on phones, tablets, desktops
- **Knowledge base** — sidebar shows all topics and past questions

## File Structure

```
src/
├── app/
│   ├── api/
│   │   ├── research/route.ts     # Main orchestration endpoint
│   │   ├── topics/route.ts       # List all topics
│   │   ├── topics/[topicId]/route.ts  # Questions by topic
│   │   └── report/[questionId]/route.ts  # Get report
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx                  # Main UI
├── components/
│   ├── Sidebar.tsx               # Topic/question browser
│   ├── SearchBar.tsx             # Question input
│   ├── AgentProgress.tsx         # Pipeline status indicator
│   └── ReportView.tsx            # Report display
├── lib/
│   ├── agents.ts                 # SubAgent 01, 02, 03 logic
│   ├── db.ts                     # Database helpers
│   ├── embeddings.ts             # Vector embeddings
│   ├── groq.ts                   # Groq LLM client
│   ├── supabase.ts               # Supabase client
│   └── tavily.ts                 # Web search client
└── types/index.ts                # TypeScript types
```

## Notes

- The research API route has a 60s timeout (Vercel Pro allows longer; free tier is 10s — consider upgrading for complex queries)
- Embeddings use Groq's embedding endpoint if available; falls back to keyword-based similarity search
- All API keys stay server-side; none are exposed to the browser
