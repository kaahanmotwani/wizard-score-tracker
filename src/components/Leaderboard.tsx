import { standings, type Game } from '../game/rules'

export function Leaderboard({ game }: { game: Game }) {
  return (
    <section className="card">
      <h2>Leaderboard</h2>
      <ol className="leaderboard">
        {standings(game).map((s) => (
          <li key={s.player} className={s.rank === 1 ? 'leader' : ''}>
            <span className="rank">{s.rank}</span>
            <span className="name">{s.name}</span>
            <span className="score">{s.score}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}
