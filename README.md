# 🧙 Wizard Score Tracker

A phone-friendly scorekeeper for the card game **Wizard**. Enter everyone's bids and tricks each round, and it does the math, rotates the dealer, and keeps a live leaderboard.

> **Status:** step 1 of the plan is done. The app works on one device (the person keeping score). Live multi-device viewing, hosting, and extras like stats and variant rules are coming next. See [Roadmap](#roadmap).

---

## How to use it

### 1. Start a game
1. Type in **3 to 6 players**, in the order you're sitting, going clockwise.
2. Tap **Deals first** next to whoever deals round 1.
3. Tap **Start game**.

The app shows how many rounds you'll play. Wizard uses all 60 cards, so the number of rounds is 60 ÷ players:

| Players | Rounds |
|---|---|
| 3 | 20 |
| 4 | 15 |
| 5 | 12 |
| 6 | 10 |

### 2. Each round
The top of the screen shows the round number, how many cards each player gets (round 1 = 1 card, round 2 = 2 cards, and so on), and who's dealing. The dealer moves one seat to the left every round.

1. **Enter bids.** Players are listed in bidding order, starting left of the dealer, with the dealer last. Use **+** and **−** to set each bid. A **?** means nobody has entered a bid for that player yet. Below the list, the app shows whether the table is over or under the number of tricks available. Tap **Lock in bids**.
2. **Play the hand.**
3. **Enter tricks taken.** Each player's bid is shown next to their name as a reminder. The tricks have to add up to the number of cards dealt, and the app will tell you if they don't. Tap **Score round**.

### 3. Scoring
| Result | Points |
|---|---|
| You took exactly the tricks you bid | **20 + 10 per trick** (a correct bid of 0 = 20, a correct bid of 3 = 50) |
| You missed your bid | **−10 for every trick you were off** (bid 2, took 0 = −20) |

### 4. Reading the screen
- **Leaderboard:** current totals, highest first. Tied players share a rank.
- **Scoresheet:** one row per round. Each cell shows the running total in bold, then *bid/tricks · points for that round* (green if you scored, red if you lost points). The dealer's cell for each round is shaded.

### Fixing mistakes
Tap **↶ Undo last entry** to step back one entry at a time. It reopens the last tricks you entered, then the last bids, and so on.

### Your game is saved
The game is saved on your phone as you go, so closing the tab or refreshing won't lose it. **New game** asks you to confirm before it erases the current game.

---

## Roadmap
1. ✅ **Core scorekeeper:** players, bids, tricks, scoring, leaderboard, scoresheet, undo.
2. ⏳ **Live multiplayer + hosting:** the scorekeeper shares a link or QR code, and everyone can follow the scores live on their own phones without making an account. Hosted on Vercel, with Firebase syncing the game between devices.
3. ⏳ **Extras:** optional variant rules (for example, the dealer can't bid so that total bids equal the number of tricks), game history, player stats (bid accuracy, wins), and installing it to your home screen.
4. ⏳ **Polish:** fixes based on real game nights.

---

## For developers

Built with React, TypeScript, and Vite. Tests use Vitest.

```bash
npm install
npm run dev      # start a local dev server
npm test         # run the unit tests
npm run build    # type-check and build to dist/
npm run lint     # lint with oxlint
```

Code layout:
- `src/game/rules.ts`: Wizard rules and scoring (pure functions, no UI).
- `src/game/game.ts`: game state changes (create game, submit bids/tricks, undo).
- `src/components/`: the screens.
- `src/storage.ts`: saves the current game in the browser's localStorage.

## License
Apache 2.0. See [LICENSE](LICENSE).
