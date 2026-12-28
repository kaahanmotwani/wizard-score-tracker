import { GameView } from './components/GameView'
import { Setup } from './components/Setup'
import { SharePanel } from './components/SharePanel'
import { WatchView } from './components/WatchView'
import { liveConfig } from './live/config'
import { watchIdFrom } from './live/link'
import { useHostShare } from './live/useHostShare'
import { useSavedGame } from './storage'

export default function App() {
  const watchId = watchIdFrom(window.location.search)
  return (
    <main className="app">
      <header className="app-header">
        <h1>🧙 Wizard Score Tracker</h1>
      </header>
      {watchId === null ? <Scorekeeper /> : <WatchView id={watchId} />}
    </main>
  )
}

function Scorekeeper() {
  const [game, setGame] = useSavedGame()
  const share = useHostShare(liveConfig ? game : null)
  const sharePanel = liveConfig && <SharePanel share={share} />

  if (game) {
    return (
      <GameView game={game} onChange={setGame} onNewGame={() => setGame(null)}>
        {sharePanel}
      </GameView>
    )
  }
  return (
    <>
      <Setup onStart={setGame} />
      {share.id && sharePanel}
    </>
  )
}
