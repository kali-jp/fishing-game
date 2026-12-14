# fishing-game

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/kali-jp/fishing-game/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/kali-jp/fishing-game/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

Willowbend is a one-day river fishing game drawn on a canvas. You cast into one of five zones with a rod, line and lure you choose, set the hook on the real bite, and reel only while the line stays in the green. The catch card shows the fish's weight and worth, and the ledger lists the creel, what you released, and the boathouse shop with what the day is worth.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. The game is static files under `game/` and loads nothing from the network.

To write the entry output locally:

```sh
mkdir -p out
MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
