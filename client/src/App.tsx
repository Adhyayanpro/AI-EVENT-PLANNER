import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import './App.css'

type VenueSuggestion = {
  venueName: string
  location: string
  estimatedCost: string
  whyItFits: string
}

type PlanRecord = {
  _id: string
  userPrompt: string
  suggestion: VenueSuggestion
  createdAt: string
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000'

function App() {
  const [prompt, setPrompt] = useState('')
  const [history, setHistory] = useState<PlanRecord[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const currentPlan = history[0] ?? null
  const olderPlans = useMemo(() => history.slice(1), [history])

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/plans/history`)
        if (!response.ok) {
          throw new Error('Failed to load previous searches.')
        }

        const data = (await response.json()) as { history: PlanRecord[] }
        setHistory(data.history)
      } catch (fetchError) {
        const message =
          fetchError instanceof Error
            ? fetchError.message
            : 'Unable to load history right now.'
        setError(message)
      }
    }

    void loadHistory()
  }, [])

  const submitPrompt = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)

    if (prompt.trim().length < 12) {
      setError('Please provide a little more detail so AI can plan accurately.')
      return
    }

    setIsLoading(true)

    try {
      const response = await fetch(`${API_BASE_URL}/api/plans/suggest`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ prompt })
      })

      const data = (await response.json()) as
        | { history: PlanRecord[]; error?: never }
        | { error: string; history?: never }

      if (!response.ok || 'error' in data) {
        throw new Error('error' in data ? data.error : 'Could not generate a proposal.')
      }

      setHistory(data.history)
      setPrompt('')
    } catch (submitError) {
      const message =
        submitError instanceof Error
          ? submitError.message
          : 'Something went wrong while generating your plan.'
      setError(message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="page">
      <header className="hero">
        <p className="eyebrow">Event Planning Intelligence</p>
        <h1 className="hero-title">
          Create standout events with
          <span> AI-powered precision</span>
        </h1>
        <p className="subhead">
          Describe your event naturally. AI returns a structured venue proposal and saves
          every request to your searchable history.
        </p>
      </header>

      <section className="search-panel">
        <form className="search-form" onSubmit={submitPrompt}>
          <label htmlFor="event-prompt">Describe the event</label>
          <textarea
            id="event-prompt"
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            placeholder="A 10-person leadership retreat in the mountains for 3 days with a $4k budget"
            rows={4}
          />
          <button type="submit" disabled={isLoading}>
            {isLoading ? 'AI is planning...' : 'Generate proposal'}
          </button>
        </form>

        {isLoading && (
          <div className="loading-card" role="status" aria-live="polite">
            <span className="spinner" aria-hidden="true" />
            <p>AI is planning...</p>
          </div>
        )}

        {error && <p className="error-message">{error}</p>}
      </section>

      <section className="results-grid">
        <article className="proposal-card">
          <h2>Current Proposal</h2>
          {!currentPlan && (
            <p className="empty-state">
              No proposal yet. Submit your event details to get started.
            </p>
          )}

          {currentPlan && (
            <div className="proposal-content">
              <p>
                <span>Request</span>
                {currentPlan.userPrompt}
              </p>
              <p>
                <span>Venue Name</span>
                {currentPlan.suggestion.venueName}
              </p>
              <p>
                <span>Location</span>
                {currentPlan.suggestion.location}
              </p>
              <p>
                <span>Estimated Cost</span>
                {currentPlan.suggestion.estimatedCost}
              </p>
              <p>
                <span>Why it fits</span>
                {currentPlan.suggestion.whyItFits}
              </p>
            </div>
          )}
        </article>

        <article className="history-card">
          <h2>Previous Searches</h2>
          {olderPlans.length === 0 && (
            <p className="empty-state">Past proposals will appear here after your first search.</p>
          )}

          <ul>
            {olderPlans.map((item) => (
              <li key={item._id}>
                <p className="history-time">
                  {new Date(item.createdAt).toLocaleString(undefined, {
                    dateStyle: 'medium',
                    timeStyle: 'short'
                  })}
                </p>
                <p className="history-prompt">{item.userPrompt}</p>
                <p>
                  <strong>{item.suggestion.venueName}</strong> - {item.suggestion.location}
                </p>
              </li>
            ))}
          </ul>
        </article>
      </section>
    </main>
  )
}

export default App
