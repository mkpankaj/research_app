'use client'

import { useState, useEffect } from 'react'
import { Topic, Question } from '@/types'

interface SidebarProps {
  onQuestionSelect: (questionId: string, questionText: string) => void
  refreshKey: number
  isOpen: boolean
  onClose: () => void
}

export default function Sidebar({ onQuestionSelect, refreshKey, isOpen, onClose }: SidebarProps) {
  const [topics, setTopics] = useState<Topic[]>([])
  const [expandedTopic, setExpandedTopic] = useState<string | null>(null)
  const [questions, setQuestions] = useState<Record<string, Question[]>>({})
  const [loading, setLoading] = useState(true)
  const [loadingQuestions, setLoadingQuestions] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/topics')
      .then((r) => r.json())
      .then((data) => {
        setTopics(Array.isArray(data) ? data : [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [refreshKey])

  const handleTopicClick = async (topic: Topic) => {
    if (expandedTopic === topic.id) {
      setExpandedTopic(null)
      return
    }
    setExpandedTopic(topic.id)
    if (!questions[topic.id]) {
      setLoadingQuestions(topic.id)
      const res = await fetch(`/api/topics/${topic.id}`)
      const data = await res.json()
      setQuestions((prev) => ({ ...prev, [topic.id]: Array.isArray(data) ? data : [] }))
      setLoadingQuestions(null)
    }
  }

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-20 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed top-0 left-0 h-full z-30 w-72
          lg:relative lg:z-auto lg:translate-x-0 lg:h-auto
          transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          flex flex-col border-r border-[var(--border)]
          bg-[var(--bg-card)]
        `}
      >
        {/* Sidebar Header */}
        <div className="px-5 py-4 border-b border-[var(--border)] flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--ink-light)] font-medium">
              Knowledge Base
            </p>
            <h2
              className="text-lg font-semibold mt-0.5"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Topics
            </h2>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg hover:bg-[var(--bg-secondary)] text-[var(--ink-light)] transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Topics list */}
        <div className="flex-1 overflow-y-auto py-2">
          {loading ? (
            <div className="px-4 py-3 space-y-2">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="shimmer h-9 rounded-lg" />
              ))}
            </div>
          ) : topics.length === 0 ? (
            <div className="px-5 py-8 text-center">
              <div className="w-10 h-10 rounded-full bg-[var(--bg-secondary)] flex items-center justify-center mx-auto mb-3">
                <svg className="w-5 h-5 text-[var(--ink-light)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <p className="text-sm text-[var(--ink-light)]">No topics yet.</p>
              <p className="text-xs text-[var(--ink-light)] mt-1 opacity-70">Ask a question to get started.</p>
            </div>
          ) : (
            <ul className="px-2">
              {topics.map((topic, i) => (
                <li key={topic.id} style={{ animationDelay: `${i * 40}ms` }} className="animate-slide-in opacity-0 [animation-fill-mode:forwards]">
                  <button
                    onClick={() => handleTopicClick(topic)}
                    className={`
                      w-full text-left px-3 py-2.5 rounded-lg mb-0.5
                      flex items-center justify-between gap-2
                      transition-all duration-150
                      ${expandedTopic === topic.id
                        ? 'bg-amber-50 text-[var(--ink-dark)]'
                        : 'hover:bg-[var(--bg-secondary)] text-[var(--ink-mid)]'}
                    `}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-2 h-2 rounded-full flex-shrink-0 transition-colors ${
                          expandedTopic === topic.id ? 'bg-amber-500' : 'bg-[var(--border)]'
                        }`}
                      />
                      <span className="text-sm font-medium truncate">{topic.name}</span>
                    </span>
                    <svg
                      className={`w-4 h-4 flex-shrink-0 text-[var(--ink-light)] transition-transform duration-200 ${
                        expandedTopic === topic.id ? 'rotate-180' : ''
                      }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {/* Questions under topic */}
                  {expandedTopic === topic.id && (
                    <ul className="ml-4 mb-1 border-l-2 border-amber-100 pl-3">
                      {loadingQuestions === topic.id ? (
                        <li className="py-1">
                          <div className="shimmer h-7 rounded" />
                        </li>
                      ) : (questions[topic.id] ?? []).length === 0 ? (
                        <li className="text-xs text-[var(--ink-light)] py-2 px-1">No questions yet</li>
                      ) : (
                        (questions[topic.id] ?? []).map((q) => (
                          <li key={q.id}>
                            <button
                              onClick={() => {
                                onQuestionSelect(q.id, q.question_text)
                                onClose()
                              }}
                              className="w-full text-left text-xs text-[var(--ink-mid)] hover:text-[var(--ink-dark)] hover:bg-amber-50 px-2 py-1.5 rounded transition-colors leading-snug"
                            >
                              {q.question_text.length > 70
                                ? q.question_text.slice(0, 70) + '…'
                                : q.question_text}
                            </button>
                          </li>
                        ))
                      )}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-[var(--border)]">
          <p className="text-[10px] text-[var(--ink-light)] text-center">
            {topics.length} topic{topics.length !== 1 ? 's' : ''} · Powered by Groq + LLaMA 3
          </p>
        </div>
      </aside>
    </>
  )
}
