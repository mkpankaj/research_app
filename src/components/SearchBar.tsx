'use client'

import { useState, useRef, useEffect } from 'react'

interface SearchBarProps {
  onSubmit: (question: string) => void
  isLoading: boolean
}

const PLACEHOLDER_QUESTIONS = [
  'What is the current state of quantum computing?',
  'How does mRNA vaccine technology work?',
  'What are the latest developments in AI?',
  'What causes climate change and what can we do?',
  'How does blockchain technology work?',
]

export default function SearchBar({ onSubmit, isLoading }: SearchBarProps) {
  const [question, setQuestion] = useState('')
  const [placeholder, setPlaceholder] = useState(PLACEHOLDER_QUESTIONS[0])
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    let i = 0
    const interval = setInterval(() => {
      i = (i + 1) % PLACEHOLDER_QUESTIONS.length
      setPlaceholder(PLACEHOLDER_QUESTIONS[i])
    }, 4000)
    return () => clearInterval(interval)
  }, [])

  const handleSubmit = () => {
    const q = question.trim()
    if (!q || isLoading) return
    onSubmit(q)
    setQuestion('')
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  // Auto-resize textarea
  useEffect(() => {
    const ta = textareaRef.current
    if (ta) {
      ta.style.height = 'auto'
      ta.style.height = Math.min(ta.scrollHeight, 140) + 'px'
    }
  }, [question])

  return (
    <div className="relative">
      <div
        className={`
          flex gap-3 bg-[var(--bg-card)] border rounded-xl p-3 shadow-sm
          transition-all duration-200
          ${isLoading ? 'border-amber-200 opacity-70' : 'border-[var(--border)] hover:border-amber-300 focus-within:border-amber-400 focus-within:shadow-md focus-within:shadow-amber-50'}
        `}
      >
        <div className="flex-shrink-0 mt-1.5">
          <div
            className={`w-7 h-7 rounded-lg flex items-center justify-center ${
              isLoading ? 'bg-amber-100' : 'bg-amber-50'
            }`}
          >
            {isLoading ? (
              <div className="w-3.5 h-3.5 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
            ) : (
              <svg className="w-3.5 h-3.5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            )}
          </div>
        </div>

        <textarea
          ref={textareaRef}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={isLoading}
          rows={1}
          className="flex-1 bg-transparent text-[var(--ink-dark)] placeholder-[var(--ink-light)] resize-none outline-none text-sm leading-relaxed py-1.5"
        />

        <button
          onClick={handleSubmit}
          disabled={!question.trim() || isLoading}
          className={`
            self-end flex-shrink-0 px-4 py-2 rounded-lg text-sm font-medium
            transition-all duration-150
            ${question.trim() && !isLoading
              ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-sm hover:shadow'
              : 'bg-[var(--bg-secondary)] text-[var(--ink-light)] cursor-not-allowed'}
          `}
        >
          {isLoading ? 'Researching…' : 'Research'}
        </button>
      </div>
      <p className="text-[10px] text-[var(--ink-light)] mt-1.5 ml-1">
        Press Enter to submit · Shift+Enter for new line
      </p>
    </div>
  )
}
