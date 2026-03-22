import { useState, useRef, useCallback, useEffect } from 'react'
import { getResponse, disambiguationOptions } from './mockData'

// ─── Icons ────────────────────────────────────────────────────────────────────

function DatabaseIcon({ size = 32 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <ellipse cx="12" cy="5" rx="9" ry="3" />
      <path d="M3 5v4c0 1.657 4.03 3 9 3s9-1.343 9-3V5" />
      <path d="M3 9v4c0 1.657 4.03 3 9 3s9-1.343 9-3V9" />
      <path d="M3 13v4c0 1.657 4.03 3 9 3s9-1.343 9-3v-4" />
    </svg>
  )
}

function RunIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M8 5.14v14l11-7-11-7z" />
    </svg>
  )
}

function PencilIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  )
}

function CopyIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}

function QuestionIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  )
}

function ShieldIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  )
}

function ChevronRightIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="9 18 15 12 9 6" />
    </svg>
  )
}

function ClockIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  )
}

// ─── SQL Syntax Highlighter ───────────────────────────────────────────────────

const SQL_KEYWORDS = [
  'SELECT', 'FROM', 'WHERE', 'GROUP BY', 'ORDER BY', 'LIMIT', 'JOIN',
  'LEFT JOIN', 'INNER JOIN', 'ON', 'AND', 'OR', 'AS', 'HAVING', 'DISTINCT',
  'COUNT', 'SUM', 'AVG', 'MAX', 'MIN', 'DATE_TRUNC', 'INTERVAL', 'OVER',
  'PARTITION BY', 'ROUND', 'CURRENT_DATE', 'INSERT', 'UPDATE', 'DELETE',
  'CREATE', 'DROP', 'WITH', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END', 'IN',
  'NOT', 'IS', 'NULL', 'TRUE', 'FALSE', 'BETWEEN', 'LIKE',
]

const SORTED_KEYWORDS = [...SQL_KEYWORDS].sort((a, b) => b.length - a.length)

function highlightSQL(sql) {
  const segments = []
  let remaining = sql
  let guard = 0

  while (remaining.length > 0 && guard++ < 10000) {
    if (remaining[0] === "'") {
      const end = remaining.indexOf("'", 1)
      if (end === -1) { segments.push({ type: 'string', text: remaining }); break }
      segments.push({ type: 'string', text: remaining.slice(0, end + 1) })
      remaining = remaining.slice(end + 1)
      continue
    }

    if (remaining.startsWith('--')) {
      const lineEnd = remaining.indexOf('\n')
      if (lineEnd === -1) { segments.push({ type: 'comment', text: remaining }); break }
      segments.push({ type: 'comment', text: remaining.slice(0, lineEnd) })
      remaining = remaining.slice(lineEnd)
      continue
    }

    let matched = false
    for (const kw of SORTED_KEYWORDS) {
      const regex = new RegExp('^' + kw.replace(/ /g, '\\s+'), 'i')
      const m = remaining.match(regex)
      if (m) {
        const after = remaining[m[0].length]
        if (after === undefined || /[\s(),;*]/.test(after)) {
          segments.push({ type: 'keyword', text: m[0] })
          remaining = remaining.slice(m[0].length)
          matched = true
          break
        }
      }
    }
    if (matched) continue

    const numMatch = remaining.match(/^-?\d+(\.\d+)?/)
    if (numMatch) {
      segments.push({ type: 'number', text: numMatch[0] })
      remaining = remaining.slice(numMatch[0].length)
      continue
    }

    const last = segments[segments.length - 1]
    if (last?.type === 'plain') { last.text += remaining[0] }
    else { segments.push({ type: 'plain', text: remaining[0] }) }
    remaining = remaining.slice(1)
  }

  return segments.map((seg, i) => {
    if (seg.type === 'keyword') return <span key={i} className="text-blue-400 font-medium">{seg.text}</span>
    if (seg.type === 'string')  return <span key={i} className="text-green-400">{seg.text}</span>
    if (seg.type === 'number')  return <span key={i} className="text-amber-400">{seg.text}</span>
    if (seg.type === 'comment') return <span key={i} className="text-gray-500 italic">{seg.text}</span>
    return <span key={i}>{seg.text}</span>
  })
}

// ─── Copy Button ─────────────────────────────────────────────────────────────

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      onClick={() => {
        navigator.clipboard.writeText(text)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      }}
      className="p-1.5 rounded text-gray-500 hover:text-gray-200 hover:bg-white/10 transition-colors cursor-pointer"
      title="Copy SQL"
    >
      {copied ? <CheckIcon /> : <CopyIcon />}
    </button>
  )
}

// ─── Confidence Badge ─────────────────────────────────────────────────────────

function ConfidenceBadge({ confidence }) {
  const isHigh = confidence === 'high'
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${
      isHigh
        ? 'text-green-700 bg-green-50 border-green-200'
        : 'text-amber-700 bg-amber-50 border-amber-200'
    }`}>
      <span className={`w-1.5 h-1.5 rounded-full ${isHigh ? 'bg-green-500' : 'bg-amber-400'}`} />
      {isHigh ? 'High confidence' : 'Medium confidence'}
    </span>
  )
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function Skeleton() {
  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden animate-pulse animate-fade-slide-in">
      <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
        <div className="h-2.5 bg-gray-200 rounded w-24" />
        <div className="h-5 bg-gray-200 rounded-full w-32" />
      </div>
      <div className="bg-gray-950 p-4 space-y-2.5">
        <div className="h-3 bg-gray-700 rounded w-2/3" />
        <div className="h-3 bg-gray-700 rounded w-4/5" />
        <div className="h-3 bg-gray-700 rounded w-1/2" />
        <div className="h-3 bg-gray-700 rounded w-3/4" />
        <div className="h-3 bg-gray-700 rounded w-2/5" />
      </div>
      <div className="px-4 py-4 border-t border-gray-200 space-y-3">
        <div className="h-2.5 bg-gray-200 rounded w-24 mb-1" />
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center gap-2.5">
            <div className="h-5 bg-violet-100 rounded w-16" />
            <div className="h-2.5 bg-gray-200 rounded w-48" />
          </div>
        ))}
      </div>
      <div className="px-4 py-3 border-t border-gray-200 bg-gray-50/50 flex gap-2">
        <div className="h-8 bg-blue-200 rounded-lg w-24" />
        <div className="h-8 bg-gray-100 rounded-lg w-20 border border-gray-200" />
      </div>
    </div>
  )
}

// ─── Empty State ──────────────────────────────────────────────────────────────

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-gray-400 select-none animate-fade-slide-in">
      <div className="mb-4 opacity-20">
        <DatabaseIcon size={36} />
      </div>
      <p className="text-sm text-gray-400">Ask a question to generate SQL</p>
      <p className="mt-1 text-xs text-gray-300">
        Try a suggestion above or type your own
      </p>
    </div>
  )
}

// ─── Review Card ──────────────────────────────────────────────────────────────

function ReviewCard({ result, onRunQuery, isRunning, isDone }) {
  const [isEditing, setIsEditing] = useState(false)
  const [editedSql, setEditedSql] = useState(result.sql)

  // Reset state when result changes (e.g. follow-up or rerun)
  useEffect(() => {
    setIsEditing(false)
    setEditedSql(result.sql)
  }, [result])

  function handleEditOrRun() {
    if (isEditing) {
      setIsEditing(false)
      onRunQuery()
    } else {
      setIsEditing(true)
    }
  }

  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden animate-fade-slide-in">
      <div className="px-4 py-3 bg-white border-b border-gray-200 flex items-center justify-between">
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
          Generated SQL
        </span>
        <ConfidenceBadge confidence={result.confidence} />
      </div>

      <div className="relative bg-gray-950 group">
        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
          <CopyButton text={editedSql} />
        </div>
        {isEditing ? (
          <textarea
            className="w-full bg-gray-950 text-gray-100 font-mono text-sm p-4 outline-none resize-none leading-relaxed"
            value={editedSql}
            onChange={(e) => setEditedSql(e.target.value)}
            rows={Math.max(editedSql.split('\n').length + 1, 4)}
            spellCheck={false}
            autoComplete="off"
            autoFocus
          />
        ) : (
          <pre className="text-gray-100 font-mono text-sm p-4 overflow-x-auto leading-relaxed">
            <code>{highlightSQL(editedSql)}</code>
          </pre>
        )}
      </div>

      <div className="px-4 py-4 border-t border-gray-100 bg-white">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
          Interpretation
        </p>
        <div className="space-y-2">
          {result.interpretations.map((item, i) => (
            <div key={i} className="flex items-start gap-2.5">
              <span className="shrink-0 mt-px px-2 py-0.5 bg-violet-50 border border-violet-100 text-violet-700 rounded text-xs font-medium whitespace-nowrap">
                {item.phrase}
              </span>
              <span className="shrink-0 mt-0.5 text-gray-300 text-xs">→</span>
              <code className="text-gray-500 text-xs font-mono leading-relaxed break-all">
                {item.mapping}
              </code>
            </div>
          ))}
        </div>
      </div>

      {result.note && (
        <div className="px-4 py-3 border-t border-amber-100 bg-amber-50 flex items-start gap-2.5">
          <span className="shrink-0 mt-px text-amber-500 text-sm">⚠</span>
          <p className="text-xs text-amber-700 leading-relaxed">{result.note}</p>
        </div>
      )}

      {!isDone ? (
        <div className="px-4 py-3 border-t border-gray-200 bg-gray-50/50 flex items-center gap-2">
          {!isEditing && (
            <button
              onClick={onRunQuery}
              disabled={isRunning}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer"
            >
              {isRunning ? (
                <>
                  <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Running…
                </>
              ) : (
                <><RunIcon /> Run query</>
              )}
            </button>
          )}
          <button
            onClick={handleEditOrRun}
            disabled={isRunning}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
              isEditing
                ? 'text-white bg-blue-600 hover:bg-blue-700'
                : 'text-gray-600 bg-white border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {isEditing
              ? <><RunIcon /> Run edited query</>
              : <><PencilIcon /> Edit SQL</>}
          </button>
          {isEditing && (
            <button
              onClick={() => { setIsEditing(false); setEditedSql(result.sql) }}
              className="px-3 py-2 text-sm text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
            >
              Cancel
            </button>
          )}
        </div>
      ) : (
        <div className="px-4 py-2.5 border-t border-gray-200 bg-gray-50/50 flex items-center justify-between">
          <span className="text-xs text-gray-400">Query executed successfully</span>
          <button
            onClick={onRunQuery}
            className="text-xs font-medium text-blue-600 hover:text-blue-700 transition-colors cursor-pointer"
          >
            Rerun
          </button>
        </div>
      )}
    </div>
  )
}

// ─── Disambiguation Card ──────────────────────────────────────────────────────

function DisambiguationCard({ options, onSelect }) {
  return (
    <div className="border border-blue-200 rounded-xl overflow-hidden animate-fade-slide-in">
      <div className="px-4 py-3 bg-blue-50 border-b border-blue-200 flex items-center gap-2.5">
        <span className="text-blue-500"><QuestionIcon /></span>
        <div>
          <p className="text-sm font-semibold text-blue-900">
            I need to clarify <span className="font-bold">"active users"</span>
          </p>
          <p className="text-xs text-blue-600 mt-0.5">
            Choose a definition to generate the exact SQL
          </p>
        </div>
      </div>
      <div className="divide-y divide-gray-100 bg-white">
        {options.map((opt) => (
          <button
            key={opt.label}
            onClick={() => onSelect(opt.response)}
            className="w-full text-left px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-gray-50 transition-colors cursor-pointer group"
          >
            <div>
              <p className="text-sm font-medium text-gray-900">{opt.label}</p>
              <code className="mt-0.5 inline-block text-xs font-mono text-gray-400 group-hover:text-gray-500 transition-colors">
                {opt.column}
              </code>
            </div>
            <span className="shrink-0 text-gray-300 group-hover:text-gray-500 transition-colors">
              <ChevronRightIcon />
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}

// ─── Danger Card ──────────────────────────────────────────────────────────────

function DangerCard({ verb }) {
  return (
    <div className="border border-red-200 rounded-xl overflow-hidden animate-fade-slide-in">
      <div className="px-4 py-3 bg-red-50 border-b border-red-200 flex items-center gap-2.5">
        <span className="text-red-500"><ShieldIcon /></span>
        <p className="text-sm font-semibold text-red-900">Destructive query blocked</p>
      </div>
      <div className="px-4 py-4 bg-white">
        <p className="text-sm text-gray-700 leading-relaxed">
          This query would modify data. For safety, only{' '}
          <code className="px-1.5 py-0.5 bg-gray-100 rounded text-xs font-mono text-gray-700">
            SELECT
          </code>{' '}
          queries are allowed.
        </p>
        <div className="mt-3 inline-flex items-center gap-1.5">
          <span className="text-xs text-gray-400">Detected:</span>
          <code className="px-1.5 py-0.5 bg-red-50 border border-red-200 rounded text-xs font-mono text-red-700">
            {verb}
          </code>
        </div>
      </div>
    </div>
  )
}

// ─── Results Section ──────────────────────────────────────────────────────────

function ResultsSection({ result, onFollowUp }) {
  const { headline, columns, rows, followUps } = result
  return (
    <div className="mt-4 space-y-4 animate-fade-slide-in">
      <div className="border border-gray-200 rounded-xl px-6 py-5 bg-white">
        <p className="text-[2.75rem] leading-none font-bold text-gray-900 tracking-tight tabular-nums">
          {headline.value}
        </p>
        <p className="mt-1.5 text-sm text-gray-500">{headline.label}</p>
      </div>

      <div className="border border-gray-200 rounded-xl overflow-hidden bg-white">
        <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Results</span>
          <span className="text-xs text-gray-400 tabular-nums">
            {rows.length} {rows.length === 1 ? 'row' : 'rows'}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                {columns.map((col) => (
                  <th key={col}
                    className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3 whitespace-nowrap">
                    {col.replace(/_/g, ' ')}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, ri) => (
                <tr key={ri} className={ri % 2 === 1 ? 'bg-gray-50/50' : 'bg-white'}>
                  {columns.map((col) => (
                    <td key={col} className="px-4 py-2.5 text-gray-700 whitespace-nowrap tabular-nums">
                      {row[col] ?? '—'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {followUps?.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2.5">
            Follow-up
          </p>
          <div className="flex flex-wrap gap-2">
            {followUps.map((chip) => (
              <button
                key={chip}
                onClick={() => onFollowUp(chip)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-600 bg-white border border-gray-200 rounded-full hover:bg-gray-50 hover:border-gray-300 transition-colors cursor-pointer"
              >
                <span className="text-gray-400 text-xs">↗</span>
                {chip}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Suggestion Chips ─────────────────────────────────────────────────────────

const SUGGESTIONS = [
  'How many users signed up last week',
  'Top 10 customers by revenue',
  'Monthly active users this quarter',
  'Churn rate last quarter',
]

function SuggestionChips({ onSelect }) {
  return (
    <div className="flex flex-wrap gap-2 mt-3">
      {SUGGESTIONS.map((s) => (
        <button key={s} onClick={() => onSelect(s)}
          className="px-3 py-1.5 text-sm text-gray-600 bg-white border border-gray-200 rounded-full hover:bg-gray-50 hover:border-gray-300 transition-colors duration-100 cursor-pointer">
          {s}
        </button>
      ))}
    </div>
  )
}

// ─── History Sidebar ──────────────────────────────────────────────────────────

const INITIAL_HISTORY = [
  { id: -1, query: 'Revenue by month',            time: '12 min ago' },
  { id: -2, query: 'Top 10 customers by revenue', time: '34 min ago' },
  { id: -3, query: 'Churn rate last quarter',      time: '1 hr ago'   },
]

function Sidebar({ history, activeId, onSelect }) {
  return (
    <aside className="hidden lg:flex flex-col fixed inset-y-0 left-0 w-56 bg-white border-r border-gray-100 z-20">
      {/* Brand */}
      <div className="px-4 pt-6 pb-4">
        <div className="flex items-center gap-2">
          <span className="text-gray-600">
            <DatabaseIcon size={16} />
          </span>
          <span className="text-sm font-semibold text-gray-900 tracking-tight">
            Query Builder
          </span>
        </div>
        <p className="mt-1 text-xs text-gray-400 leading-snug">
          Natural language to SQL
        </p>
      </div>

      <div className="border-t border-gray-100" />

      {/* History */}
      <div className="flex-1 overflow-y-auto py-3 px-2">
        <p className="px-2 mb-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
          Recent
        </p>
        <div className="space-y-0.5">
          {history.map((entry) => (
            <button
              key={entry.id}
              onClick={() => onSelect(entry.query)}
              className={`w-full text-left px-2.5 py-2 rounded-lg transition-colors group ${
                entry.id === activeId
                  ? 'bg-blue-50 border border-blue-100'
                  : 'hover:bg-gray-50'
              }`}
            >
              <p className={`text-xs font-medium truncate leading-snug ${
                entry.id === activeId ? 'text-blue-800' : 'text-gray-700'
              }`}>
                {entry.query}
              </p>
              <p className="flex items-center gap-1 text-xs text-gray-400 mt-0.5">
                <ClockIcon />
                {entry.time}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Keyboard hint */}
      <div className="border-t border-gray-100 px-4 py-3.5">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 text-xs text-gray-400">
            <kbd className="px-1.5 py-0.5 bg-gray-100 border border-gray-200 rounded font-mono text-[10px] text-gray-500 leading-none">
              ↵
            </kbd>
            run
          </span>
          <span className="flex items-center gap-1.5 text-xs text-gray-400">
            <kbd className="px-1.5 py-0.5 bg-gray-100 border border-gray-200 rounded font-mono text-[10px] text-gray-500 leading-none">
              Esc
            </kbd>
            clear
          </span>
        </div>
      </div>
    </aside>
  )
}

// ─── Main App ─────────────────────────────────────────────────────────────────

export default function App() {
  const [query, setQuery]         = useState('')
  const [phase, setPhase]         = useState('idle')
  const [reviewData, setReviewData] = useState(null)
  const [history, setHistory]     = useState(INITIAL_HISTORY)
  const [activeId, setActiveId]   = useState(null)
  const [areaOpacity, setAreaOpacity] = useState(1)

  const inputRef  = useRef(null)
  const nextId    = useRef(1)
  const pendingRef = useRef(null) // cancel inflight timers on new submit

  // ── Transition helper ───────────────────────────────────────────────────────
  const fadeSwap = useCallback((fn) => {
    setAreaOpacity(0)
    const t = setTimeout(() => { fn(); setAreaOpacity(1) }, 140)
    return t
  }, [])

  // ── Keyboard: Escape clears input ──────────────────────────────────────────
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      setQuery('')
      inputRef.current?.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // ── Core submit ────────────────────────────────────────────────────────────
  const submitQuery = useCallback((q) => {
    const trimmed = q.trim()
    if (!trimmed) return

    // Cancel any in-flight delayed transition
    if (pendingRef.current) clearTimeout(pendingRef.current)

    const resp = getResponse(trimmed)

    // Add to history
    const id = nextId.current++
    setHistory(prev => [{ id, query: trimmed, time: 'just now' }, ...prev.slice(0, 9)])
    setActiveId(id)

    if (resp.type === 'dangerous') {
      fadeSwap(() => { setReviewData(resp); setPhase('dangerous') })
      return
    }

    fadeSwap(() => { setPhase('loading'); setReviewData(null) })

    pendingRef.current = setTimeout(() => {
      fadeSwap(() => {
        setReviewData(resp)
        setPhase(resp.type === 'disambiguation' ? 'disambiguation' : 'review')
      })
    }, 1500)
  }, [fadeSwap])

  const handleSelectDefinition = useCallback((resp) => {
    fadeSwap(() => { setReviewData(resp); setPhase('review') })
  }, [fadeSwap])

  const handleRunQuery = useCallback(() => {
    setPhase('running')
    setTimeout(() => setPhase('done'), 450)
  }, [])

  const handleSubmit = useCallback((e) => {
    e?.preventDefault()
    submitQuery(query)
  }, [query, submitQuery])

  const handleSuggestion = useCallback((s) => {
    setQuery(s)
    submitQuery(s)
    inputRef.current?.focus()
  }, [submitQuery])

  const handleFollowUp = useCallback((chip) => {
    setQuery(chip)
    inputRef.current?.focus()
    submitQuery(chip)
  }, [submitQuery])

  return (
    <div className="min-h-screen bg-white">

      <Sidebar history={history} activeId={activeId} onSelect={handleSuggestion} />

      {/* Main — offset right of sidebar on lg+ */}
      <div className="lg:pl-56">
        <div className="max-w-2xl mx-auto px-6 pt-14 pb-24">

          {/* Page header — only show on large screens since sidebar has the brand */}
          <div className="mb-8">
            <h1 className="text-xl font-semibold text-gray-900 tracking-tight lg:hidden">
              Query Builder
            </h1>
            <p className="text-sm text-gray-500 lg:hidden mt-0.5">
              Natural language to SQL, instantly.
            </p>
            <h2 className="hidden lg:block text-lg font-semibold text-gray-900 tracking-tight">
              New query
            </h2>
          </div>

          {/* Input */}
          <div className="mb-8">
            <form onSubmit={handleSubmit} className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ask a question about your data..."
                className="flex-1 px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all duration-150"
                autoComplete="off"
                spellCheck={false}
              />
              <button
                type="submit"
                disabled={!query.trim() || phase === 'loading'}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors duration-150 cursor-pointer"
              >
                <RunIcon />
                Run
              </button>
            </form>
            <SuggestionChips onSelect={handleSuggestion} />
          </div>

          {/* Results area — crossfade on state transitions */}
          <div
            style={{ opacity: areaOpacity }}
            className="transition-opacity duration-[140ms]"
          >
            {phase === 'idle' && <EmptyState />}
            {phase === 'loading' && <Skeleton />}

            {phase === 'dangerous' && reviewData && (
              <DangerCard verb={reviewData.verb} />
            )}

            {phase === 'disambiguation' && (
              <DisambiguationCard
                options={disambiguationOptions}
                onSelect={handleSelectDefinition}
              />
            )}

            {(phase === 'review' || phase === 'running' || phase === 'done') && reviewData && (
              <>
                <ReviewCard
                  result={reviewData}
                  onRunQuery={handleRunQuery}
                  isRunning={phase === 'running'}
                  isDone={phase === 'done'}
                />
                {phase === 'done' && (
                  <ResultsSection result={reviewData} onFollowUp={handleFollowUp} />
                )}
              </>
            )}
          </div>

        </div>
      </div>

    </div>
  )
}
