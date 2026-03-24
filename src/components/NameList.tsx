import { useState } from 'react'
import CloseIcon from '@mui/icons-material/Close'
import type { SearchResult } from '../types'

const WIKI_URL_PREFIX = 'https://en.wikipedia.org/wiki/'

function wikipediaUrl(title: string): string {
  return WIKI_URL_PREFIX + encodeURIComponent(title.replace(/ /g, '_'))
}

interface NameListProps {
  names: SearchResult[]
  onRemove?: (index: number) => void
}

export function NameList({ names, onRemove }: NameListProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)

  return (
    <aside style={styles.aside}>
      <div style={styles.scrollArea}>
        <h2 style={styles.title}>Answers</h2>
        <div style={styles.list}>
          {names.map((item, index) => (
          <div
            key={`${item.text}-${index}`}
            style={styles.itemRow}
            onMouseEnter={() => setHoveredIndex(index)}
            onMouseLeave={() => setHoveredIndex(null)}
          >
            <span style={styles.itemNumber}>{index + 1}</span>
            {item.verified ? (
              <a
                href={wikipediaUrl(item.text)}
                target="_blank"
                rel="noopener noreferrer"
                style={styles.link}
              >
                {item.text}
              </a>
            ) : (
              <span style={styles.unverifiedText}>"{item.text}"</span>
            )}
            {onRemove && hoveredIndex === index && (
              <button
                type="button"
                style={styles.removeBtn}
                onClick={(e) => {
                  e.preventDefault()
                  onRemove(index)
                }}
                onMouseEnter={() => setHoveredIndex(index)}
                title="Remove"
                aria-label={`Remove ${item.text}`}
              >
                <CloseIcon sx={{ fontSize: 16 }} />
              </button>
            )}
          </div>
        ))}
      </div>
      </div>
      <p style={styles.hint}>[Shift + Backspace] to remove last entry</p>
    </aside>
  )
}

const styles: Record<string, React.CSSProperties> = {
  aside: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    width: '100%',
    flex: 1,
    minHeight: 0,
  },
  scrollArea: {
    flex: 1,
    minHeight: 0,
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  title: {
    margin: 0,
    fontSize: '16px',
    fontWeight: 600,
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  itemRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    position: 'relative',
    paddingRight: '24px',
  },
  itemNumber: {
    flexShrink: 0,
    fontSize: '14px',
    color: '#666',
    minWidth: '5ch',
    width: '5ch',
    textAlign: 'right',
  },
  link: {
    flex: 1,
    fontSize: '14px',
    color: '#000',
    textDecoration: 'underline',
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  unverifiedText: {
    flex: 1,
    fontSize: '14px',
    color: '#000',
    fontStyle: 'italic',
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  removeBtn: {
    position: 'absolute',
    right: 0,
    top: '50%',
    transform: 'translateY(-50%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 24,
    height: 24,
    padding: 0,
    border: 'none',
    background: 'transparent',
    color: '#666',
    cursor: 'pointer',
  },
  hint: {
    margin: 0,
    flexShrink: 0,
    fontSize: '12px',
    color: '#999',
  },
}
