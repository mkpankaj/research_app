export interface Topic {
  id: string
  name: string
  slug: string
  created_at: string
}

export interface Question {
  id: string
  topic_id: string
  question_text: string
  created_at: string
}

export interface Report {
  id: string
  question_id: string
  question_text: string
  topic_id: string
  summary: string
  sources: Source[]
  created_at: string
}

export interface Source {
  title: string
  url: string
  snippet?: string
}

export interface ResearchResult {
  question: string
  summary: string
  sources: Source[]
  topic: string
  fromCache: boolean
}

export interface AgentStatus {
  stage: 'idle' | 'searching' | 'reviewing' | 'summarizing' | 'saving' | 'done' | 'error'
  message: string
}
