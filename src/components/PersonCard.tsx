import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined'
import type { PersonResult } from '../types'
import { thumbnailLowRes } from '../utils/thumbnail'

const SEARCH_BAR_HEIGHT = 48
const BUTTON_GAP = 12
export const DESCRIPTION_HEIGHT = 63

function wikipediaUrl(title: string): string {
  return 'https://en.wikipedia.org/wiki/' + encodeURIComponent(title.replace(/ /g, '_'))
}

interface PersonCardProps {
  person: PersonResult
  onNotWhoIMeant: () => void
  onBack?: () => void
  canGoBack?: boolean
  buttonRowWidth?: number
  alreadyOnList?: boolean
}

export function PersonCard({
  person,
  onNotWhoIMeant,
  onBack,
  canGoBack = false,
  buttonRowWidth = 348,
  alreadyOnList = false,
}: PersonCardProps) {
  const nameStyle = alreadyOnList ? { ...styles.name, ...styles.nameAlreadyOnList } : styles.name
  const descriptionStyle = alreadyOnList ? { ...styles.description, ...styles.descriptionAlreadyOnList } : styles.description
  return (
    <div style={{ ...styles.card, width: buttonRowWidth, maxWidth: buttonRowWidth }}>
      <div style={person.thumbnail ? styles.imageContainerWithPhoto : styles.imageContainer}>
        {person.thumbnail ? (
          <img
            src={thumbnailLowRes(person.thumbnail)}
            alt={person.title}
            style={styles.image}
          />
        ) : (
          <div style={styles.imagePlaceholder}>
            <PersonOutlinedIcon sx={{ fontSize: 96, color: '#f0f0f0' }} />
          </div>
        )}
      </div>
      <h2 style={nameStyle}>
        <a
          href={wikipediaUrl(person.title)}
          target="_blank"
          rel="noopener noreferrer"
          style={alreadyOnList ? { ...styles.nameLink, textDecoration: 'line-through underline' } : styles.nameLink}
        >
          {person.title}
        </a>
      </h2>
      <p style={descriptionStyle}>{person.description}</p>
      {alreadyOnList && (
        <p style={styles.alreadyOnListWarning}>Already on the list</p>
      )}
      <div style={{ ...styles.buttonRow, width: buttonRowWidth }}>
        <button
          style={{
            ...styles.button,
            ...(!canGoBack ? { opacity: 0.5, cursor: 'not-allowed' as const } : {}),
          }}
          onClick={onBack}
          type="button"
          disabled={!canGoBack}
          title="Press Shift+Tab for previous"
        >
          Back [Shift + Tab]
        </button>
        <button
          style={styles.button}
          onClick={onNotWhoIMeant}
          type="button"
          title="Press Tab for next"
        >
          Not who I meant [Tab]
        </button>
      </div>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  card: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '12px',
    flexShrink: 0,
  },
  imageContainer: {
    width: 200,
    height: 200,
    flexShrink: 0,
    border: '1px solid #ccc',
  },
  imageContainerWithPhoto: {
    height: 200,
    width: 'fit-content',
    maxWidth: '100%',
    flexShrink: 0,
    border: '1px solid #ccc',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
  },
  image: {
    height: 200,
    width: 'auto',
    maxWidth: '100%',
    display: 'block',
    objectFit: 'contain',
  },
  imagePlaceholder: {
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    margin: 0,
    fontSize: '20px',
    fontWeight: 600,
    flexShrink: 0,
  },
  nameAlreadyOnList: {
    color: '#999',
    textDecoration: 'line-through',
  },
  nameLink: {
    color: 'inherit',
    textDecoration: 'underline',
  },
  description: {
    margin: 0,
    width: '100%',
    height: DESCRIPTION_HEIGHT,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    display: '-webkit-box',
    WebkitLineClamp: 3,
    WebkitBoxOrient: 'vertical' as const,
    fontSize: '14px',
    color: '#333',
    textAlign: 'center',
  },
  descriptionAlreadyOnList: {
    color: '#999',
  },
  alreadyOnListWarning: {
    margin: 0,
    fontSize: '13px',
    color: '#c00',
    fontWeight: 500,
  },
  buttonRow: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: BUTTON_GAP,
    marginTop: '8px',
  },
  button: {
    flex: 1,
    minHeight: SEARCH_BAR_HEIGHT,
    padding: '0 16px',
    border: '1px solid #000',
    background: '#fff',
    cursor: 'pointer',
    fontSize: '14px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
}

export { styles as personCardStyles }

interface NoResultCardProps {
  userInput: string
  onAddAnyway: () => void
  onBack?: () => void
  canGoBack?: boolean
  buttonRowWidth?: number
}

export function NoResultCard({
  userInput,
  onAddAnyway,
  onBack,
  canGoBack = false,
  buttonRowWidth = 348,
}: NoResultCardProps) {
  return (
    <div style={{ ...styles.card, width: buttonRowWidth, maxWidth: buttonRowWidth }}>
      <div style={styles.imageContainer}>
        <div style={styles.imagePlaceholder}>
          <PersonOutlinedIcon sx={{ fontSize: 96, color: '#f0f0f0' }} />
        </div>
      </div>
      <h2 style={styles.name}>&quot;{userInput}&quot;</h2>
      <p style={styles.description}>No other search results found on Wikipedia</p>
      <div style={{ ...styles.buttonRow, width: buttonRowWidth }}>
        <button
          style={{
            ...styles.button,
            ...(!canGoBack ? { opacity: 0.5, cursor: 'not-allowed' as const } : {}),
          }}
          onClick={onBack}
          type="button"
          disabled={!canGoBack}
          title="Press Shift+Tab for previous"
        >
          Back [Shift + Tab]
        </button>
        <button
          style={{ ...styles.button, background: '#000', color: '#fff' }}
          onClick={onAddAnyway}
          type="button"
          title="Press Shift+Enter to add anyway"
        >
          Add anyway [Shift + Enter]
        </button>
      </div>
    </div>
  )
}
