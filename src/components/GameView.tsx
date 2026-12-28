import { useState } from 'react'
import { phase, undo } from '../game/game'
import { cardsInRound, dealerForRound, standings, totalRounds, type Game } from '../game/rules'
import { Leaderboard } from './Leaderboard'
import { RoundEntry } from './RoundEntry'
import { Scoresheet } from './Scoresheet'

interface Props {
  game: Game
  onChange: (game: Game) => void
  onNewGame: () => void
}

export function GameView({ game, onChange, onNewGame }: Props) {
  const [confirmingNew, setConfirmingNew] = useState(false)
  const finished = phase(game) === 'finished'
  const roundNumber = game.rounds.length
  const rounds = totalRounds(game.players.length)
  const canUndo = finished || game.rounds.length > 1 || game.rounds[0].bids.some((b) => b !== null)

  return (
    <>
      {finished ? (
        <section className="card winner">
          <h2>Game over</h2>
          <p>
            🏆{' '}
            {standings(game)
              .filter((s) => s.rank === 1)
              .map((s) => s.name)
              .join(' & ')}{' '}
            wins!
          </p>
        </section>
      ) : (
        <>
          <p className="round-info">
            Round <strong>{roundNumber}</strong> of {rounds} · {cardsInRound(roundNumber)} {cardsInRound(roundNumber) === 1 ? 'card' : 'cards'} each · Dealer:{' '}
            <strong>{game.players[dealerForRound(game, roundNumber)]}</strong>
          </p>
          <RoundEntry game={game} onChange={onChange} />
        </>
      )}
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
