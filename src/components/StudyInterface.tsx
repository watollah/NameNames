import { useState, useCallback, useEffect, useRef, useLayoutEffect } from 'react'
import PauseIcon from '@mui/icons-material/Pause'
import PlayArrowIcon from '@mui/icons-material/PlayArrow'
import SendIcon from '@mui/icons-material/Send'
import CloseIcon from '@mui/icons-material/Close'
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined'
import { useTimer } from '../hooks/useTimer'
import { searchPerson } from '../api/personSearch'
import { getPageSummary } from '../api/wikipedia'
import type { PersonResult, SearchResult } from '../types'
import { PersonCard, NoResultCard } from './PersonCard'
import { NameInput } from './NameInput'
import { NameList } from './NameList'
import { SubmitDeclaration } from './SubmitDeclaration'

type Phase = 'active' | 'submit'

interface StudyInterfaceProps {
  onCancel?: () => void
}

export function StudyInterface({ onCancel }: StudyInterfaceProps) {
  const { formatted, seconds, start, stop, pause, resume } = useTimer()
  const [isPaused, setIsPaused] = useState(false)
  const [phase, setPhase] = useState<Phase>('active')
  const [finalDuration, setFinalDuration] = useState<number>(0)
  const [names, setNames] = useState<SearchResult[]>([])
  const [currentPerson, setCurrentPerson] = useState<PersonResult | null>(null)
  const [currentPersonIndex, setCurrentPersonIndex] = useState(0)
  const [currentSearchResults, setCurrentSearchResults] = useState<PersonResult[]>([])
  const [pendingInput, setPendingInput] = useState('')
  const [noMatchInput, setNoMatchInput] = useState<string | null>(null)
  const [noMatchWasFromTabThrough, setNoMatchWasFromTabThrough] = useState(false)
  const [hasCycledWithTab, setHasCycledWithTab] = useState(false)
  const [isSearching, setIsSearching] = useState(false)
  const hasStarted = useRef(false)
  const lastSearchQueryRef = useRef('')
  const nameInputRef = useRef<{ focus: () => void } | null>(null)
  const headerRightRef = useRef<HTMLDivElement>(null)
  const searchBarContainerRef = useRef<HTMLDivElement>(null)
  const [answersListWidth, setAnswersListWidth] = useState(220)
  const [searchBarWidth, setSearchBarWidth] = useState(348)

  useEffect(() => {
    if (!hasStarted.current) {
      hasStarted.current = true
      start()
    }
  }, [start])

  // Refocus search bar when search completes so user can keep typing
  useEffect(() => {
    if (!isSearching) {
      nameInputRef.current?.focus()
    }
  }, [isSearching])

  // Lazy-load thumbnail only for the currently displayed person (and only when they don't have one)
  useEffect(() => {
    if (!currentPerson || currentPerson.thumbnail) return
    const title = currentPerson.title
    let cancelled = false
    getPageSummary(title).then((summary) => {
      if (cancelled) return
      const thumb = summary?.thumbnail?.source
      if (!thumb) return
      setCurrentSearchResults((prev) =>
        prev.map((r) => (r.title === title ? { ...r, thumbnail: thumb } : r))
      )
      setCurrentPerson((p) => (p && p.title === title ? { ...p, thumbnail: thumb } : p))
    })
    return () => {
      cancelled = true
    }
  }, [currentPerson?.title, currentPerson?.thumbnail])

  // Match answers list width to Submit + gap + Cancel buttons
  useLayoutEffect(() => {
    const el = headerRightRef.current
    if (!el) return
    const update = () => setAnswersListWidth(el.offsetWidth)
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Match PersonCard button row width to search bar + submit button
  useLayoutEffect(() => {
    const el = searchBarContainerRef.current
    if (!el) return
    const update = () => setSearchBarWidth(el.offsetWidth)
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const showNoMatch = noMatchInput !== null

  const isOnList = useCallback(
    (person: { title: string; wikibaseItem?: string }) =>
      names.some(
        (n) =>
          (n.wikibaseItem && person.wikibaseItem && n.wikibaseItem === person.wikibaseItem) ||
          n.text === person.title
      ),
    [names]
  )

  /** For PersonCard: already on list excluding the last entry (the currently selected one). */
  const isAlreadyOnListExcludingLast = useCallback(
    (person: { title: string; wikibaseItem?: string }) =>
      names.length > 1 &&
      names.slice(0, -1).some(
        (n) =>
          (n.wikibaseItem && person.wikibaseItem && n.wikibaseItem === person.wikibaseItem) ||
          n.text === person.title
      ),
    [names]
  )

  const addName = useCallback(
    (text: string, verified: boolean, wikibaseItem?: string) => {
      setNames((prev) => {
        const alreadyThere = prev.some(
          (n) =>
            (n.wikibaseItem && wikibaseItem && n.wikibaseItem === wikibaseItem) ||
            n.text === text
        )
        if (alreadyThere) return prev
        return [...prev, { text, verified, wikibaseItem }]
      })
      if (!verified) {
        setCurrentPerson(null)
        setCurrentSearchResults([])
        setCurrentPersonIndex(0)
      }
      setNoMatchInput(null)
      setPendingInput('')
    },
    []
  )

  const removeNameAtIndex = useCallback((index: number) => {
    setNames((prev) => prev.filter((_, i) => i !== index))
    setCurrentPerson(null)
    setTimeout(() => nameInputRef.current?.focus(), 0)
  }, [])

  const handleNotWhoIMeant = useCallback(() => {
    if (currentSearchResults.length === 0) return

    setHasCycledWithTab(true)
    const nextIndex = currentPersonIndex + 1
    if (nextIndex < currentSearchResults.length) {
      const nextResult = currentSearchResults[nextIndex]
      setCurrentPerson(nextResult)
      setCurrentPersonIndex(nextIndex)
      setNames((prev) => {
        const withoutLast = prev.slice(0, -1)
        const alreadyThere = withoutLast.some(
          (n) =>
            (n.wikibaseItem &&
              nextResult.wikibaseItem &&
              n.wikibaseItem === nextResult.wikibaseItem) ||
            n.text === nextResult.title
        )
        if (alreadyThere) return withoutLast
        return [
          ...withoutLast,
          { text: nextResult.title, verified: true, wikibaseItem: nextResult.wikibaseItem },
        ]
      })
    } else {
      // Reached end of results (tabbed through all) – keep results so Back can restore
      setNames((prev) => prev.slice(0, -1))
      setCurrentPerson(null)
      setNoMatchInput(lastSearchQueryRef.current)
      setNoMatchWasFromTabThrough(true)
    }
    // Keep focus on search bar after tabbing through options
    setTimeout(() => nameInputRef.current?.focus(), 0)
  }, [currentPersonIndex, currentSearchResults])

  const handleWhoIMeantBack = useCallback(() => {
    // At "end of list" no-match screen: go back to last result
    if (noMatchInput !== null && currentSearchResults.length > 0) {
      const lastIndex = currentSearchResults.length - 1
      const lastResult = currentSearchResults[lastIndex]
      setCurrentPerson(lastResult)
      setCurrentPersonIndex(lastIndex)
      setNames((prev) => {
        const alreadyThere = prev.some(
          (n) =>
            (n.wikibaseItem &&
              lastResult.wikibaseItem &&
              n.wikibaseItem === lastResult.wikibaseItem) ||
            n.text === lastResult.title
        )
        if (alreadyThere) return prev
        return [
          ...prev,
          { text: lastResult.title, verified: true, wikibaseItem: lastResult.wikibaseItem },
        ]
      })
      setNoMatchInput(null)
      setTimeout(() => nameInputRef.current?.focus(), 0)
      return
    }
    if (currentSearchResults.length === 0 || currentPersonIndex <= 0) return
    const prevIndex = currentPersonIndex - 1
    const prevResult = currentSearchResults[prevIndex]
    setCurrentPerson(prevResult)
    setCurrentPersonIndex(prevIndex)
    setNames((prev) => {
      const withoutLast = prev.slice(0, -1)
      const alreadyThere = withoutLast.some(
        (n) =>
          (n.wikibaseItem &&
            prevResult.wikibaseItem &&
            n.wikibaseItem === prevResult.wikibaseItem) ||
          n.text === prevResult.title
      )
      if (alreadyThere) return withoutLast
      return [
        ...withoutLast,
        { text: prevResult.title, verified: true, wikibaseItem: prevResult.wikibaseItem },
      ]
    })
    setTimeout(() => nameInputRef.current?.focus(), 0)
  }, [currentPersonIndex, currentSearchResults, noMatchInput])

  const handleSubmitName = useCallback(async (input: string) => {
    const trimmed = input.trim()
    if (!trimmed || isSearching) return

    setIsSearching(true)
    setPendingInput(trimmed)
    lastSearchQueryRef.current = trimmed
    setHasCycledWithTab(false)
    setNoMatchInput(null)
    setCurrentPerson(null)
    setCurrentSearchResults([])
    setCurrentPersonIndex(0)

    try {
      const results = await searchPerson(trimmed)

      if (results.length > 0) {
        setCurrentSearchResults(results)
        setCurrentPerson(results[0])
        setCurrentPersonIndex(0)
        addName(results[0].title, true, results[0].wikibaseItem)
      } else {
        setNoMatchInput(trimmed)
        setNoMatchWasFromTabThrough(false)
        setCurrentSearchResults([])
        setCurrentPerson(null)
      }
    } catch {
      setNoMatchInput(trimmed)
      setNoMatchWasFromTabThrough(false)
      setCurrentSearchResults([])
      setCurrentPerson(null)
    } finally {
      setIsSearching(false)
    }
  }, [isSearching, addName])

  const handleAddAnyways = useCallback(() => {
    if (noMatchInput) {
      addName(noMatchInput, false)
      setNoMatchInput(null)
    }
  }, [noMatchInput, addName])

  const handleRemoveLastAndClear = useCallback(() => {
    if (names.length === 0) return
    setNames((prev) => prev.slice(0, -1))
    setCurrentPerson(null)
    setCurrentSearchResults([])
    setCurrentPersonIndex(0)
    setNoMatchInput(null)
    setTimeout(() => nameInputRef.current?.focus(), 0)
  }, [names.length])

  const handleSubmitResult = useCallback(() => {
    setFinalDuration(seconds)
    stop()
    setPhase('submit')
  }, [stop, seconds])


  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (phase !== 'active' || isPaused) return

      if (e.key === 'Backspace' && e.shiftKey) {
        e.preventDefault()
        handleRemoveLastAndClear()
        return
      }

      if (e.key === 'Enter' && e.shiftKey) {
        e.preventDefault()
        if (showNoMatch) {
          handleAddAnyways()
          setTimeout(() => nameInputRef.current?.focus(), 0)
        }
        return
      }

      if (e.key === 'Tab') {
        e.preventDefault()
        if (e.shiftKey && currentSearchResults.length > 0 && (showNoMatch || currentPerson)) {
          handleWhoIMeantBack()
        } else if (currentPerson && currentSearchResults.length > 0) {
          handleNotWhoIMeant()
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [phase, isPaused, showNoMatch, currentPerson, currentSearchResults.length, handleNotWhoIMeant, handleWhoIMeantBack, handleAddAnyways, handleRemoveLastAndClear])

  if (phase === 'submit') {
    return (
      <SubmitDeclaration
        names={names}
        durationSeconds={finalDuration}
        onBack={() => setPhase('active')}
      />
    )
  }

  const handlePause = useCallback(() => {
    pause()
    setIsPaused(true)
  }, [pause])

  const handleResume = useCallback(() => {
    resume()
    setIsPaused(false)
  }, [resume])

  return (
    <div style={styles.layout}>
      {isPaused && <div style={styles.overlay} />}
      <header style={styles.header}>
        <div style={styles.timerRow}>
          {isPaused ? (
            <button style={styles.resumeBtn} onClick={handleResume} type="button" title="Resume">
              <PlayArrowIcon sx={{ fontSize: 20 }} />
            </button>
          ) : (
            <button style={styles.pauseBtn} onClick={handlePause} type="button" title="Pause">
              <PauseIcon sx={{ fontSize: 20 }} />
            </button>
          )}
          <span style={styles.timer}>{formatted}</span>
        </div>
        <div style={styles.headerCenter}>
          <span style={styles.nameCount}>{names.length}</span>
        </div>
        <div style={styles.headerRight} ref={headerRightRef}>
          <button style={styles.submitBtn} onClick={handleSubmitResult} type="button">
            <SendIcon sx={{ fontSize: 18 }} /> Submit result
          </button>
          <button style={styles.cancelBtn} onClick={() => onCancel?.()} type="button">
            <CloseIcon sx={{ fontSize: 18 }} /> Cancel Demo
          </button>
        </div>
      </header>

      <main style={styles.main}>
        <div style={styles.leftColumn}>
          <div style={{ ...styles.instructionsWrapper, width: answersListWidth }}>
            <h2 style={styles.instructionsTitle}>Instructions</h2>
            <p style={styles.instructionsText}>
              Type a name in the search bar and press Enter to find them on Wikipedia. If the first result isn’t the right person, press Tab to cycle through other matches, or Back (Shift+Tab) to go back. Add names to your list; click the × on hover to remove one. Press Shift+Backspace to remove the last entry and clear search results. When done, click Submit result.
            </p>
          </div>
        </div>

        <div style={styles.center}>
          <div style={styles.centerContent}>
            <div style={{ ...styles.personCardFrame, width: searchBarWidth }}>
              {currentPerson && !isPaused ? (
                <PersonCard
                  person={currentPerson}
                  onNotWhoIMeant={handleNotWhoIMeant}
                  onBack={handleWhoIMeantBack}
                  canGoBack={currentPersonIndex > 0}
                  buttonRowWidth={searchBarWidth}
                  alreadyOnList={isAlreadyOnListExcludingLast(currentPerson)}
                />
              ) : showNoMatch && !isPaused ? (
                <NoResultCard
                  userInput={noMatchInput ?? ''}
                  onAddAnyway={() => {
                    handleAddAnyways()
                    setTimeout(() => nameInputRef.current?.focus(), 0)
                  }}
                  onBack={handleWhoIMeantBack}
                  canGoBack={currentSearchResults.length > 0}
                  buttonRowWidth={searchBarWidth}
                />
              ) : (
                <div style={{ ...styles.placeholderCard, width: searchBarWidth }}>
                  <div style={styles.placeholderImage}>
                    <PersonOutlinedIcon sx={{ fontSize: 96, color: '#f0f0f0' }} />
                  </div>
                  <div style={styles.placeholderName} />
                  <div style={styles.placeholderDescription} />
                </div>
              )}
            </div>

            <div style={styles.searchArea}>
              <div ref={searchBarContainerRef} style={styles.searchBarContainer}>
                <NameInput
                  ref={nameInputRef}
                  onSubmit={handleSubmitName}
                  disabled={isSearching || isPaused}
                  placeholder={isSearching ? 'Searching...' : isPaused ? 'Paused' : 'Name a name...'}
                  restoreValue={null}
                />
              </div>
            </div>
          </div>
        </div>

        <div style={styles.rightColumn}>
          <div style={{ ...styles.nameListWrapper, width: answersListWidth }}>
            <NameList names={names} onRemove={removeNameAtIndex} />
          </div>
        </div>
      </main>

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
  layout: {
    minHeight: '100vh',
    background: '#fff',
    display: 'flex',
    flexDirection: 'column',
    position: 'relative',
  },
  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0, 0, 0, 0.4)',
    zIndex: 10,
    pointerEvents: 'auto',
  },
  header: {
    position: 'relative',
    zIndex: 20,
    background: '#fff',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px 24px',
    borderBottom: '1px solid #e0e0e0',
  },
  headerRight: {
    display: 'flex',
    gap: '12px',
  },
  headerCenter: {
    position: 'absolute',
    left: '50vw',
    transform: 'translateX(-50%)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  nameCount: {
    fontSize: '24px',
    fontFamily: 'monospace',
  },
  submitBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
    padding: '8px 16px',
    border: '1px solid #000',
    background: '#000',
    color: '#fff',
    cursor: 'pointer',
  },
  cancelBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
    padding: '8px 16px',
    border: '1px solid #999',
    background: '#fff',
    color: '#666',
    cursor: 'pointer',
  },
  rightColumn: {
    position: 'absolute',
    right: '24px',
    top: '24px',
    bottom: '24px',
    width: 'max-content',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    minHeight: 0,
  },
  leftColumn: {
    position: 'absolute',
    left: '24px',
    top: '24px',
    bottom: '24px',
    width: 'max-content',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    minHeight: 0,
  },
  instructionsWrapper: {
    flex: 1,
    overflow: 'auto',
    alignSelf: 'stretch',
    padding: '12px',
    boxSizing: 'border-box',
  },
  instructionsTitle: {
    margin: 0,
    marginBottom: '8px',
    fontSize: '16px',
    fontWeight: 600,
    color: '#888',
  },
  instructionsText: {
    margin: 0,
    fontSize: '14px',
    color: '#888',
    lineHeight: 1.5,
  },
  nameListWrapper: {
    flex: 1,
    minHeight: 0,
    display: 'flex',
    flexDirection: 'column',
    alignSelf: 'stretch',
    border: '1px solid #ccc',
    padding: '12px',
    boxSizing: 'border-box',
  },
  timerRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  timer: {
    fontSize: '24px',
    fontFamily: 'monospace',
  },
  pauseBtn: {
    padding: '6px 12px',
    border: '1px solid #999',
    background: '#fff',
    color: '#666',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
  },
  resumeBtn: {
    padding: '6px 12px',
    border: '1px solid #000',
    background: '#000',
    color: '#fff',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
  },
  main: {
    flex: 1,
    position: 'relative',
    padding: '24px',
    minHeight: 0,
  },
  center: {
    position: 'absolute',
    left: '50%',
    top: 24,
    bottom: 24,
    transform: 'translateX(-50%)',
    maxWidth: '560px',
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    boxSizing: 'border-box',
  },
  centerContent: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '16px',
  },
  personCardFrame: {
    minHeight: 468,
    flexShrink: 0,
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
    boxSizing: 'border-box',
  },
  placeholderCard: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 12,
    flexShrink: 0,
  },
  placeholderImage: {
    width: 200,
    height: 200,
    border: '1px solid #ccc',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderName: {
    width: 200,
    height: 24,
  },
  placeholderDescription: {
    width: '100%',
    height: 140,
    boxSizing: 'border-box',
  },
  searchArea: {
    flex: 0,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 12,
    marginTop: 24,
  },
  searchBarContainer: {
    display: 'inline-flex',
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
