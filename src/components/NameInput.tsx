import { useState, useCallback, useEffect, useRef, forwardRef, useImperativeHandle } from 'react'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'

interface NameInputProps {
  onSubmit: (value: string) => void
  disabled?: boolean
  placeholder?: string
  restoreValue?: string | null
}

export interface NameInputHandle {
  focus: () => void
}

export const NameInput = forwardRef<NameInputHandle, NameInputProps>(function NameInput(
  { onSubmit, disabled, placeholder = 'Name a name...', restoreValue },
  ref
) {
  const [value, setValue] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useImperativeHandle(ref, () => ({
    focus: () => inputRef.current?.focus(),
  }), [])

  useEffect(() => {
    if (restoreValue != null) {
      setValue(restoreValue)
    }
  }, [restoreValue])

  const handleSubmit = useCallback(() => {
    const trimmed = value.trim()
    if (trimmed && !disabled) {
      onSubmit(trimmed)
      setValue('')
      // Focus is restored by parent when search completes (input is disabled during search)
    }
  }, [value, disabled, onSubmit])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault()
        handleSubmit()
      }
    },
    [handleSubmit]
  )

  return (
    <div style={styles.container}>
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        placeholder={placeholder}
        style={styles.input}
      />
      <button
        style={{ ...styles.button, ...((disabled || !value.trim()) ? { opacity: 0.5, cursor: 'not-allowed' } : {}) }}
        onClick={handleSubmit}
        disabled={disabled || !value.trim()}
        type="button"
        title="Submit name"
      >
        <ArrowForwardIcon sx={{ fontSize: 22, color: '#fff' }} />
      </button>
    </div>
  )
})

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 0,
  },
  input: {
    padding: '12px 16px',
    fontSize: '16px',
    border: '1px solid #000',
    borderRight: 'none',
    background: '#fff',
    minWidth: '420px',
  },
  button: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 48,
    minWidth: 48,
    padding: 0,
    border: '1px solid #000',
    background: '#000',
    color: '#fff',
    cursor: 'pointer',
  },
}
