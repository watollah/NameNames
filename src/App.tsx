import { useState } from 'react'
import { StartScreen } from './components/StartScreen'
import { StudyInterface } from './components/StudyInterface'

function App() {
  const [started, setStarted] = useState(false)

  const handleStart = () => {
    setStarted(true)
  }

  if (!started) {
    return <StartScreen onStart={handleStart} />
  }

  return <StudyInterface onCancel={() => setStarted(false)} />
}

export default App
