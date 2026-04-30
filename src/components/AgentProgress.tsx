'use client'

import { AgentStatus } from '@/types'

const STAGES = [
  { key: 'searching', label: 'Web Search', icon: '🔍', desc: 'Scraping verified sources' },
  { key: 'reviewing', label: 'Review', icon: '✅', desc: 'Validating content quality' },
  { key: 'summarizing', label: 'Summarize', icon: '📝', desc: 'Generating report' },
  { key: 'saving', label: 'Save', icon: '💾', desc: 'Storing in knowledge base' },
]

interface AgentProgressProps {
  status: AgentStatus
}

export default function AgentProgress({ status }: AgentProgressProps) {
  const currentIdx = STAGES.findIndex((s) => s.key === status.stage)

  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-5 animate-fade-in">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
        <p className="text-sm font-medium text-[var(--ink-dark)]">
          {status.message || 'Processing your research request…'}
        </p>
      </div>

      <div className="flex items-center gap-1.5">
        {STAGES.map((stage, i) => {
          const isDone = currentIdx > i
          const isActive = currentIdx === i
          const isPending = currentIdx < i

          return (
            <div key={stage.key} className="flex items-center gap-1.5 flex-1 min-w-0">
              <div className="flex flex-col items-center flex-1">
                <div
                  className={`
                    w-8 h-8 rounded-full flex items-center justify-center text-sm
                    transition-all duration-300
                    ${isDone ? 'bg-sage-500 text-white' : ''}
                    ${isActive ? 'bg-amber-500 text-white ring-4 ring-amber-100 animate-pulse' : ''}
                    ${isPending ? 'bg-[var(--bg-secondary)] text-[var(--ink-light)]' : ''}
                  `}
                  style={{
                    backgroundColor: isDone ? '#5d8a5d' : isActive ? '#f59e0b' : undefined,
                  }}
                >
                  {isDone ? (
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <span>{stage.icon}</span>
                  )}
                </div>
                <span
                  className={`text-[10px] mt-1 font-medium text-center leading-tight ${
                    isActive ? 'text-amber-600' : isDone ? 'text-[var(--sage)]' : 'text-[var(--ink-light)]'
                  }`}
                >
                  {stage.label}
                </span>
              </div>

              {i < STAGES.length - 1 && (
                <div
                  className={`h-0.5 flex-1 mb-4 transition-colors duration-500 ${
                    isDone ? 'bg-[var(--sage)]' : 'bg-[var(--border)]'
                  }`}
                  style={{ backgroundColor: isDone ? '#5d8a5d' : undefined }}
                />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
