// State transitions for a game. Each function returns a new Game object.
import { MAX_PLAYERS, MIN_PLAYERS, isRoundComplete, totalRounds, validateBids, validateTricks, type Game, type Round } from './rules'

function emptyRound(playerCount: number): Round {
  return { bids: Array(playerCount).fill(null), tricks: Array(playerCount).fill(null) }
}

export function createGame(players: string[], firstDealer: number, now = Date.now()): Game {
  const names = players.map((p) => p.trim())
  if (names.length < MIN_PLAYERS || names.length > MAX_PLAYERS) {
    throw new Error(`Wizard needs ${MIN_PLAYERS} to ${MAX_PLAYERS} players.`)
  }
  if (names.some((n) => n === '')) throw new Error('Every player needs a name.')
  if (new Set(names.map((n) => n.toLowerCase())).size !== names.length) throw new Error('Player names must be different.')
  return {
    id: Math.random().toString(36).slice(2, 10),
    players: names,
    firstDealer: firstDealer % names.length,
    rounds: [emptyRound(names.length)],
    createdAt: now,
  }
}

export type Phase = 'bidding' | 'tricks' | 'finished'

export function phase(game: Game): Phase {
  const last = game.rounds.at(-1)
  if (!last || isRoundComplete(last)) return 'finished'
  return last.bids.every((b) => b !== null) ? 'tricks' : 'bidding'
}

function replaceLast(game: Game, round: Round): Game {
  return { ...game, rounds: [...game.rounds.slice(0, -1), round] }
}

export function submitBids(game: Game, bids: number[]): Game {
  const n = game.rounds.length
  const error = validateBids(bids, n)
  if (error) throw new Error(error)
  const last = game.rounds[n - 1]
  return replaceLast(game, { ...last, bids: [...bids] })
}

export function submitTricks(game: Game, tricks: number[]): Game {
  const n = game.rounds.length
  const error = validateTricks(tricks, n)
  if (error) throw new Error(error)
  const last = game.rounds[n - 1]
  const finished = replaceLast(game, { ...last, tricks: [...tricks] })
  if (n >= totalRounds(game.players.length)) return finished
  return { ...finished, rounds: [...finished.rounds, emptyRound(game.players.length)] }
}

/** Step back one entry: clears tricks if bids are in, otherwise reopens the previous round's tricks. */
export function undo(game: Game): Game {
  const last = game.rounds.at(-1)!
  if (isRoundComplete(last)) {
    return replaceLast(game, { ...last, tricks: last.tricks.map(() => null) })
  }
  if (last.bids.some((b) => b !== null)) {
    return replaceLast(game, emptyRound(game.players.length))
  }
  if (game.rounds.length === 1) return game
  const rounds = game.rounds.slice(0, -1)
  const prev = rounds.at(-1)!
  return { ...game, rounds: [...rounds.slice(0, -1), { ...prev, tricks: prev.tricks.map(() => null) }] }
}
