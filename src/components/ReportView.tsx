'use client'

import { ResearchResult } from '@/types'

interface ReportViewProps {
  result: ResearchResult
}

function parseMarkdown(text: string): string {
  return text
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>(\n|$))+/g, (match) => `<ul>${match}</ul>`)
    .replace(/\n\n/g, '</p><p>')
    .replace(/^(?!<[hul])(.+)$/gm, (line) =>
      line.trim() && !line.startsWith('<') ? `<p>${line}</p>` : line
    )
}

export default function ReportView({ result }: ReportViewProps) {
  const wordCount = result.summary.split(/\s+/).filter(Boolean).length
  const readTime = Math.ceil(wordCount / 200)
  const date = new Date().toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return (
    <article className="animate-fade-in">
      {/* Report header */}
      <div className="mb-6">
        {result.fromCache && (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-xs font-medium mb-3">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            Retrieved from knowledge base
          </div>
        )}
        {result.topic && (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg-secondary)] text-[var(--ink-light)] text-xs font-medium mb-3 ml-2">
            {result.topic}
          </div>
        )}

        <h1
          className="text-2xl md:text-3xl font-bold leading-tight text-[var(--ink-dark)] mb-3"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {result.question}
        </h1>

        <div className="flex items-center gap-4 text-xs text-[var(--ink-light)]">
          <span>{date}</span>
          <span className="w-1 h-1 rounded-full bg-[var(--border)]" />
          <span>{wordCount} words</span>
          <span className="w-1 h-1 rounded-full bg-[var(--border)]" />
          <span>{readTime} min read</span>
          <span className="w-1 h-1 rounded-full bg-[var(--border)]" />
          <span>{result.sources.length} sources</span>
        </div>
      </div>

      {/* Divider */}
      <div className="h-px bg-gradient-to-r from-amber-200 via-[var(--border)] to-transparent mb-6" />

      {/* Report body */}
      <div
        className="prose-report"
        dangerouslySetInnerHTML={{ __html: parseMarkdown(result.summary) }}
      />

      {/* Sources */}
      {result.sources.length > 0 && (
        <div className="mt-8 pt-6 border-t border-[var(--border)]">
          <h3
            className="text-sm font-semibold text-[var(--ink-dark)] mb-3 uppercase tracking-wider"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            References & Sources
          </h3>
          <ul className="space-y-2">
            {result.sources.map((source, i) => (
              <li key={i} className="flex gap-3 group">
                <span className="text-xs text-[var(--ink-light)] font-mono mt-0.5 w-5 flex-shrink-0">
                  [{i + 1}]
                </span>
                <div className="min-w-0">
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-medium text-amber-700 hover:text-amber-900 hover:underline transition-colors leading-snug block"
                  >
                    {source.title}
                  </a>
                  <p className="text-xs text-[var(--ink-light)] truncate mt-0.5">{source.url}</p>
                  {source.snippet && (
                    <p className="text-xs text-[var(--ink-light)] mt-1 line-clamp-2 leading-relaxed">
                      {source.snippet}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  )
}
