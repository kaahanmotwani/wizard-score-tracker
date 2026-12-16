import { Setup } from './components/Setup'
import { GameView } from './components/GameView'
import { useSavedGame } from './storage'

export default function App() {
  const [game, setGame] = useSavedGame()
  return (
    <main className="app">
      <header className="app-header">
        <h1>🧙 Wizard Score Tracker</h1>
      </header>
      {game ? <GameView game={game} onChange={setGame} onNewGame={() => setGame(null)} /> : <Setup onStart={setGame} />}
    </main>
  )
}
