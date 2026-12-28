# 🧙 Wizard Score Tracker

A phone-friendly scorekeeper for the card game **Wizard**. Enter everyone's bids and tricks each round, and it does the math, rotates the dealer, and keeps a live leaderboard.

> **Status:** steps 1 and 2 of the plan are built: scorekeeping, and live scores for friends. Extras like stats and variant rules are next. See [Roadmap](#roadmap).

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

### Let friends follow along
1. While a game is going, the scorekeeper taps **Share live scores**.
2. Everyone else scans the **QR code**, or opens the link you send them with **Copy link** or **Send link**. They don't need an account or an app.
3. Their screen shows the round, dealer, bids, leaderboard, and scoresheet, and updates by itself when the scorekeeper locks in bids or scores a round.

Good to know:
- **Only the scorekeeper's phone can change scores.** Everyone else can only watch.
- **Anyone with the link can watch**, including the player names, so share it with the people you want to see it.
- **The link stays the same for your next game**, so nobody has to scan again.
- **If the scorekeeper loses signal,** keep playing. Friends catch up when that phone is back online.
- **Stop sharing** removes the game from the internet and the link stops working. Your game stays on your phone.
- Keep scoring in the same browser. Clearing its data, or switching to another browser or phone, means making a new link.

If you don't see **Share live scores**, this copy of the app hasn't been [set up for it](#putting-it-online). Everything else still works.

---

## Roadmap
1. ✅ **Core scorekeeper:** players, bids, tricks, scoring, leaderboard, scoresheet, undo.
2. ✅ **Live scores for friends:** the scorekeeper shares a link or QR code, and everyone can follow live on their own phones without making an account. To host it, follow [Putting it online](#putting-it-online).
3. ⏳ **Extras:** optional variant rules (for example, the dealer can't bid so that total bids equal the number of tricks), game history, player stats (bid accuracy, wins), and installing it to your home screen.
4. ⏳ **Polish:** fixes based on real game nights.

---

## Putting it online

You do this once. The app is hosted on Vercel, and Firebase passes the scores between phones. Firebase's free Spark plan is enough: it [allows](https://firebase.google.com/pricing) 20,000 writes and 50,000 reads a day, and a full game uses about 40 writes, plus about 40 reads per friend watching.

### 1. Set up Firebase
1. In the [Firebase console](https://console.firebase.google.com), create a project. You don't need Google Analytics.
2. Open **Security > Authentication**, and on the **Sign-in method** tab turn on **Anonymous**. This is how the database recognizes the scorekeeper's phone. Nobody sees a sign-in screen.
3. Open **Databases & Storage > Firestore** and choose **Create database**. Pick a location near you and start in **production mode**.
4. Open the database's **Rules** tab, replace everything there with the contents of [`firestore.rules`](firestore.rules), and publish. **Don't skip this:** these rules are what let friends watch and stop them from changing scores.
5. On the project overview page, add a **Web** app (you don't need Firebase Hosting). Keep the `firebaseConfig` values it shows for the next part.

### 2. Set up Vercel
1. In [Vercel](https://vercel.com/new), import this GitHub repository. Vercel recognizes Vite, so leave the build settings alone.
2. Add these environment variables:

   | Name | Value from `firebaseConfig` |
   |---|---|
   | `VITE_FIREBASE_API_KEY` | `apiKey` |
   | `VITE_FIREBASE_PROJECT_ID` | `projectId` |
   | `VITE_FIREBASE_APP_ID` | `appId` |

3. Deploy. If you add or change the variables later, redeploy, because they're built into the app.

These three values aren't secrets. Every Firebase web app sends them to the browser, and the security rules are what protect the data. Never add a Firebase *service account* key to this app.

### 3. Check it
Open the site's main (production) address on your phone, start a game, and share it. Open the link on another phone and score a round. If the panel says **Problem**, check that Anonymous sign-in is on and the rules are published.

If `firestore.rules` changes in a later update, publish it again the same way.

---

## For developers

Built with React, TypeScript, and Vite. Tests use Vitest.

```bash
npm install
npm run dev      # start a local dev server
npm test         # run the unit tests
npm run build    # type-check and build to dist/
npm run lint     # lint with oxlint

npm run dev:live   # dev server with live sharing, using a local Firebase emulator
npm run test:live  # test syncing and the security rules against the emulator
```

The two `live` commands need Java 25 or newer, but no Firebase account. To use a real Firebase project locally, copy `.env.example` to `.env.local` and fill it in. Without either, the app runs with live sharing hidden.

Code layout:
- `src/game/rules.ts`: Wizard rules and scoring (pure functions, no UI).
- `src/game/game.ts`: game state changes (create game, submit bids/tricks, undo).
- `src/components/`: the screens.
- `src/live/`: live sharing. `client.ts` holds all the Firebase code and is only downloaded when sharing is used.
- `firestore.rules`: who can read and write shared games.
- `src/storage.ts`: saves the current game in the browser's localStorage.

## License
Apache 2.0. See [LICENSE](LICENSE).
