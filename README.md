# murder-chickens

Retro chicken diddy. Aliens took the cows. The hens have lasers.

## Play it locally

    cd web && python3 -m http.server 8000

Then open http://localhost:8000. Press 1 or 2 to start, WASD to move, arrows to fire, P to pause, M to mute.

## Layout

- `web/` the browser arena prototype. This folder is what gets deployed.
- `tests/` rule tests (`node tests/test.js`) and a simulated player (`node tests/bot.js`).
- `art/` sprite generator scripts and `art/pack/`, the frames and atlases for Defold.
- `docs/PLAN.md` the current game plan.

The prototype is where the feel gets tuned. The Defold build comes next and reuses its numbers.

## Deploy

Pushing to `main` runs the tests and deploys `web/` to Cloudflare Workers.
Add these under Settings, Secrets and variables, Actions:

- `CLOUDFLARE_API_TOKEN` (the "Edit Cloudflare Workers" token template)
- `CLOUDFLARE_ACCOUNT_ID`

## Chicken Bucks

A parody market at `/bucks` with a made-up price in eggs, a shop of looks-only extras and transfers between players. It is not a cryptocurrency. There is no blockchain, no money value, and nothing can be bought or cashed out.

- Rules and limits: `web/bank.js`, run by a Durable Object (`src/worker.js`)
- Open: `/api/price`, `/api/history?hours=24`, `/api/ledger`, `/api/wallet/CODE`
- With a wallet key (`Authorization: Bearer ...`): `/api/me`, `/api/earn`, `/api/buy`, `/api/send`
- Tests: `node tests/bank.js`
