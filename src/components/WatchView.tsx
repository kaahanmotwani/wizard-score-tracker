import { phase } from '../game/game'
import { biddingOrder, dealerForRound, type Game } from '../game/rules'
import { liveConfig } from '../live/config'
import { useWatchedGame } from '../live/useWatchedGame'
import { GameStatus } from './GameStatus'
import { Leaderboard } from './Leaderboard'
import { Scoresheet } from './Scoresheet'

/** Read-only view of someone else's game, updated as the host enters scores. */
export function WatchView({ id }: { id: string }) {
  const state = useWatchedGame(id)

  if (!liveConfig) return <Message title="Live scores aren't available">This copy of the app isn't set up for live sharing.</Message>
  if (state.kind === 'loading') return <Message title="Connecting…">Getting the latest scores.</Message>
  if (state.kind === 'error') return <Message title="Couldn't load the scores">Check your connection, then refresh this page.</Message>
  if (!state.game) return <Message title="No live game here">The scorekeeper may have stopped sharing, or the link may be incomplete. Ask them for a new link.</Message>

  return (
    <>
      <p className="watch-status" role="status">
        <span className={`badge ${state.connected ? 'live' : ''}`}>{state.connected ? 'Live' : 'Reconnecting'}</span>
        <span className="sub">{state.connected ? 'Scores update by themselves.' : 'These scores may be out of date.'}</span>
      </p>
      <GameStatus game={state.game} />
      <CurrentBids game={state.game} />
      <Leaderboard game={state.game} />
      <Scoresheet game={state.game} />
    </>
  )
}

function CurrentBids({ game }: { game: Game }) {
  const stage = phase(game)
  if (stage === 'finished') return null
  const roundNumber = game.rounds.length
  const { bids } = game.rounds[roundNumber - 1]
  return (
    <section className="card">
      <h2>Bids this round</h2>
      {stage === 'bidding' ? (
        <p className="hint">Waiting for bids.</p>
      ) : (
        <ul className="bids">
          {biddingOrder(game.players.length, dealerForRound(game, roundNumber)).map((p) => (
            <li key={p}>
              {game.players[p]} <strong>{bids[p]}</strong>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function Message({ title, children }: { title: string; children: string }) {
  return (
    <section className="card">
      <h2>{title}</h2>
      <p className="hint">{children}</p>
      <a href={window.location.pathname}>Keep score for your own game</a>
    </section>
  )
}
