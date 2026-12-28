import { useState, type ReactNode } from 'react'
import { phase, undo } from '../game/game'
import type { Game } from '../game/rules'
import { GameStatus } from './GameStatus'
import { Leaderboard } from './Leaderboard'
import { RoundEntry } from './RoundEntry'
import { Scoresheet } from './Scoresheet'

interface Props {
  game: Game
  onChange: (game: Game) => void
  onNewGame: () => void
  /** Shown between the entry form and the scores. */
  children?: ReactNode
}

export function GameView({ game, onChange, onNewGame, children }: Props) {
  const [confirmingNew, setConfirmingNew] = useState(false)
  const finished = phase(game) === 'finished'
  const canUndo = finished || game.rounds.length > 1 || game.rounds[0].bids.some((b) => b !== null)

  return (
    <>
      <GameStatus game={game} />
      {!finished && <RoundEntry game={game} onChange={onChange} />}
      {children}
      <Leaderboard game={game} />
      <Scoresheet game={game} />
      <div className="actions">
        <button type="button" className="secondary" disabled={!canUndo} onClick={() => onChange(undo(game))}>
          ↶ Undo last entry
        </button>
        {confirmingNew ? (
          <>
            <button type="button" className="danger" onClick={onNewGame}>
              Yes, end this game
            </button>
            <button type="button" className="secondary" onClick={() => setConfirmingNew(false)}>
              Keep playing
            </button>
          </>
        ) : (
          <button type="button" className="secondary" onClick={() => (finished ? onNewGame() : setConfirmingNew(true))}>
            New game
          </button>
        )}
      </div>
    </>
  )
}
