import PsychologyAltOutlinedIcon from '@mui/icons-material/PsychologyAltOutlined'

interface StartScreenProps {
  onStart: () => void
}

export function StartScreen({ onStart }: StartScreenProps) {
  return (
    <div style={styles.container}>
      <div style={styles.content}>
        <h1 style={styles.title}>
          <PsychologyAltOutlinedIcon sx={{ fontSize: 48 }} />
          Name Names
        </h1>
        <iframe
          style={styles.video}
          src="https://www.youtube-nocookie.com/embed/6I9eWxP-hQE"
          title="Name Names"
          allow="fullscreen; picture-in-picture"
          allowFullScreen
        />
        <p style={styles.explanation}>
          How many famous people and fictional characters can you name?
        </p>
        <button style={styles.button} onClick={onStart} type="button">
          Start Demo
        </button>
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
    background: '#fff',
  },
  content: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '16px',
  },
  title: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    fontSize: '28px',
    fontWeight: 600,
  },
  video: {
    width: 420,
    height: 236,
    maxWidth: '100%',
    border: '1px solid #e0e0e0',
  },
  explanation: {
    fontSize: '14px',
    color: '#666',
    maxWidth: '320px',
    textAlign: 'center',
  },
  button: {
    padding: '16px 32px',
    fontSize: '18px',
    border: '1px solid #000',
    background: '#fff',
    color: '#000',
    cursor: 'pointer',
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
