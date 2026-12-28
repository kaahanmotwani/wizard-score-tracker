import { phase } from '../game/game'
import { cardsInRound, dealerForRound, standings, totalRounds, type Game } from '../game/rules'

/** The winner once the game is over, otherwise the current round, cards and dealer. */
export function GameStatus({ game }: { game: Game }) {
  if (phase(game) === 'finished') {
    return (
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
    )
  }
  const roundNumber = game.rounds.length
  return (
    <p className="round-info">
      Round <strong>{roundNumber}</strong> of {totalRounds(game.players.length)} · {cardsInRound(roundNumber)} {cardsInRound(roundNumber) === 1 ? 'card' : 'cards'} each · Dealer:{' '}
      <strong>{game.players[dealerForRound(game, roundNumber)]}</strong>
    </p>
  )
}
