'use client'

import { useState, useCallback } from 'react'
import Sidebar from '@/components/Sidebar'
import SearchBar from '@/components/SearchBar'
import AgentProgress from '@/components/AgentProgress'
import ReportView from '@/components/ReportView'
import { AgentStatus, ResearchResult } from '@/types'

export default function Home() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [agentStatus, setAgentStatus] = useState<AgentStatus>({ stage: 'idle', message: '' })
  const [result, setResult] = useState<ResearchResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [sidebarRefreshKey, setSidebarRefreshKey] = useState(0)

  const handleResearch = useCallback(async (question: string) => {
    setIsLoading(true)
    setResult(null)
    setError(null)
    setAgentStatus({ stage: 'searching', message: 'Starting research pipeline…' })

    try {
      const response = await fetch('/api/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question }),
      })

      if (!response.body) throw new Error('No response stream')

      const reader = response.body.getReader()
      const decoder = new TextDecoder()

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const text = decoder.decode(value)
        const lines = text.split('\n').filter((l) => l.startsWith('data: '))

        for (const line of lines) {
          try {
            const data = JSON.parse(line.slice(6))
            if (data.error) {
              setError(data.error || data.message)
              setAgentStatus({ stage: 'error', message: data.message })
            } else if (data.stage === 'done') {
              setResult(data.result)
              setAgentStatus({ stage: 'done', message: 'Research complete!' })
              setSidebarRefreshKey((k) => k + 1)
            } else if (data.stage === 'error') {
              setError(data.message)
              setAgentStatus({ stage: 'error', message: data.message })
            } else {
              setAgentStatus({ stage: data.stage, message: data.message })
            }
          } catch {
            // Skip malformed lines
          }
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Research failed'
      setError(msg)
      setAgentStatus({ stage: 'error', message: msg })
    } finally {
      setIsLoading(false)
    }
  }, [])

  const handleQuestionSelect = useCallback(async (questionId: string, questionText: string) => {
    setIsLoading(true)
    setResult(null)
    setError(null)
    setAgentStatus({ stage: 'searching', message: 'Loading from knowledge base…' })

    try {
      const res = await fetch(`/api/report/${questionId}`)
      if (!res.ok) throw new Error('Report not found')
      const report = await res.json()
      setResult({
        question: report.question_text,
        summary: report.summary,
        sources: report.sources,
        topic: '',
        fromCache: true,
      })
      setAgentStatus({ stage: 'done', message: '' })
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load report'
      setError(msg)
      setAgentStatus({ stage: 'error', message: msg })
    } finally {
      setIsLoading(false)
    }
  }, [])

  return (
    <div className="flex h-screen overflow-hidden bg-[var(--bg-primary)]">
      {/* Sidebar */}
      <Sidebar
        onQuestionSelect={handleQuestionSelect}
        refreshKey={sidebarRefreshKey}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="flex items-center gap-3 px-4 md:px-6 py-3.5 border-b border-[var(--border)] bg-[var(--bg-card)] flex-shrink-0">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded-lg hover:bg-[var(--bg-secondary)] transition-colors text-[var(--ink-mid)]"
            aria-label="Open sidebar"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-amber-500 flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            </div>
            <div>
              <h1
                className="text-base font-bold leading-none text-[var(--ink-dark)]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                ResearchAI
              </h1>
              <p className="text-[10px] text-[var(--ink-light)] leading-none mt-0.5">
                Multi-agent research assistant
              </p>
            </div>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <span className="hidden sm:flex items-center gap-1.5 text-[10px] text-[var(--ink-light)] bg-[var(--bg-secondary)] px-2.5 py-1 rounded-full border border-[var(--border)]">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
              Groq · LLaMA 3
            </span>
          </div>
        </header>

        {/* Scrollable body */}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-3xl mx-auto px-4 md:px-6 py-6 space-y-6">
            {/* Search bar */}
            <SearchBar onSubmit={handleResearch} isLoading={isLoading} />

            {/* Agent progress */}
            {isLoading && agentStatus.stage !== 'idle' && (
              <AgentProgress status={agentStatus} />
            )}

            {/* Error */}
            {error && !isLoading && (
              <div className="animate-fade-in bg-red-50 border border-red-200 rounded-xl p-4 flex gap-3">
                <svg className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                  <p className="text-sm font-medium text-red-700">Research failed</p>
                  <p className="text-xs text-red-600 mt-0.5">{error}</p>
                </div>
              </div>
            )}

            {/* Report */}
            {result && !isLoading && (
              <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-5 md:p-7 shadow-sm">
                <ReportView result={result} />
              </div>
            )}

            {/* Empty state */}
            {!result && !isLoading && !error && (
              <div className="animate-fade-in text-center py-16">
                <div
                  className="w-16 h-16 rounded-2xl mx-auto mb-5 flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)' }}
                >
                  <svg className="w-8 h-8 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                </div>
                <h2
                  className="text-xl font-semibold text-[var(--ink-dark)] mb-2"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Ask anything. Get research-backed answers.
                </h2>
                <p className="text-sm text-[var(--ink-light)] max-w-sm mx-auto leading-relaxed">
                  Our multi-agent system scrapes verified sources, reviews content quality, and delivers a concise summary report in under 60 seconds.
                </p>

                <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-xl mx-auto text-left">
                  {[
                    { icon: '🔍', label: 'Web Search', desc: 'Tavily searches 8+ sources' },
                    { icon: '✅', label: 'Quality Review', desc: 'AI validates credibility' },
                    { icon: '📋', label: 'Smart Summary', desc: '≤1000 word reports' },
                  ].map((f) => (
                    <div
                      key={f.label}
                      className="bg-[var(--bg-card)] border border-[var(--border)] rounded-lg p-3.5"
                    >
                      <div className="text-lg mb-1.5">{f.icon}</div>
                      <p className="text-xs font-semibold text-[var(--ink-dark)]">{f.label}</p>
                      <p className="text-[11px] text-[var(--ink-light)] mt-0.5">{f.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
