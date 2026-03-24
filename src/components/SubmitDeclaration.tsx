import { useState, useCallback } from 'react'
import { collection, addDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '../firebase/config'
import type { SearchResult } from '../types'

interface SubmitDeclarationProps {
  names: SearchResult[]
  durationSeconds: number
  onBack: () => void
}

export function SubmitDeclaration({ names, durationSeconds, onBack }: SubmitDeclarationProps) {
  const [accepted, setAccepted] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = useCallback(async () => {
    if (!accepted) return

    setError(null)
    try {
      await addDoc(collection(db, 'results'), {
        names: names.map((n) => ({
          text: n.text,
          verified: n.verified,
          wikibaseItem: n.wikibaseItem ?? null,
        })),
        durationSeconds,
        declarationAccepted: accepted,
        createdAt: serverTimestamp(),
      })
      setSubmitted(true)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to submit')
    }
  }, [accepted, names, durationSeconds])

  if (submitted) {
    return (
      <div style={styles.container}>
        <div style={styles.content}>
          <h2 style={styles.title}>Thank you</h2>
          <p style={styles.text}>Your response has been submitted.</p>
        </div>
        <footer style={styles.footer}>
          <span style={styles.footerText}>
            Demo for Hank Green · Made by Hannes Watolla ·{' '}
            <a href="#" style={styles.footerLink}>GitHub</a>
          </span>
        </footer>
      </div>
    )
  }

  return (
    <div style={styles.container}>
      <div style={styles.content}>
        <h2 style={styles.title}>Declaration</h2>
        <p style={styles.declaration}>
          I declare that I completed this test without assistance and to the best of my abilities.
        </p>
        <label style={styles.label}>
          <input
            type="checkbox"
            checked={accepted}
            onChange={(e) => setAccepted(e.target.checked)}
          />
          <span>I agree to the above declaration</span>
        </label>
        {error && <p style={styles.error}>{error}</p>}
        <div style={styles.actions}>
          <button style={styles.button} onClick={handleSubmit} disabled={!accepted} type="button">
            Submit
          </button>
          <button style={styles.buttonSecondary} onClick={onBack} type="button">
            Back
          </button>
        </div>
      </div>
      <footer style={styles.footer}>
        <span style={styles.footerText}>
          Demo for Hank Green · Made by Hannes Watolla ·{' '}
          <a href="#" style={styles.footerLink}>GitHub</a>
        </span>
      </footer>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    minHeight: '100vh',
    padding: '24px',
  },
  content: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '24px',
  },
  title: {
    fontSize: '24px',
  },
  declaration: {
    maxWidth: '400px',
    textAlign: 'center',
    lineHeight: 1.6,
  },
  label: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    cursor: 'pointer',
  },
  error: {
    color: '#c00',
  },
  actions: {
    display: 'flex',
    gap: '16px',
  },
  button: {
    padding: '12px 24px',
    border: '1px solid #000',
    background: '#fff',
    cursor: 'pointer',
  },
  buttonSecondary: {
    padding: '12px 24px',
    border: '1px solid #999',
    background: '#fff',
    color: '#666',
    cursor: 'pointer',
  },
  text: {
    color: '#666',
  },
  footer: {
    padding: '16px 24px',
    textAlign: 'center',
  },
  footerText: {
    fontSize: '14px',
    color: '#888',
  },
  footerLink: {
    color: '#888',
    textDecoration: 'underline',
  },
}
