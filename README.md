# 🍁 Canada Points Calculator

A small, free, open-source calculator that explains Canadian credit-card
points math in plain language:

1. **Is this redemption worth it?** — cents per point for a flight or hotel,
   after the taxes and fees you still pay in cash.
2. **Monthly earn with a bonus cap** — e.g. 5 points per $1 on eats &
   drinks on the first $2,500 a month, then 1 point per $1. See exactly
   what going over the cap costs you.
3. **Transfer points to a partner** — what your balance becomes at
   different transfer ratios (1:1, 1:0.75, 1:1.2, or a custom ratio).
4. **How long to reach a goal?** — months to a target balance at your
   current earn rate.

No sign-up, no tracking, no dependencies. Everything runs locally in
your browser; nothing you type leaves your device.

## Status: early stage 🌱

This is a new, small project. It currently has limited GitHub activity
and no established user base — it exists because Canadian points rules
(earn caps, transfer ratios, expiry rules) are scattered across issuer
pages that are sometimes out of date, and the math is rarely shown
plainly. Issues, corrections, and pull requests are very welcome,
especially corrections backed by an official issuer or program page.

## Run it

Open `index.html` in any modern browser. That's it — no build step,
no server.

Or serve the folder with any static host, for example GitHub Pages:
**Settings → Pages → Deploy from a branch → `main` / root**.

## Run the tests

Requires Node.js 18 or newer (uses the built-in test runner, no
packages to install):

```sh
npm test
# or directly:
node --test tests/*.test.js
```

The calculation logic lives in `calculator.js` as pure functions shared
by the web page and the tests.

## Project layout

| File | Purpose |
| --- | --- |
| `index.html` | The calculator page (accessible, works offline, light/dark) |
| `calculator.js` | Pure calculation helpers + transfer-ratio presets |
| `tests/calculator.test.js` | Unit tests (Node's built-in runner) |
| `LICENSE` | MIT licence |

## Roadmap

- [ ] French translation (fr-CA)
- [ ] Points-expiry checker (inactivity rules differ by program)
- [ ] Welcome-bonus tracker (spend requirement vs. deadline)
- [ ] More card presets, each linked to its official terms page
- [ ] Shareable result links (values encoded in the URL, still no server)

## Contributing

Corrections to rates, caps, or ratios should link to the official
issuer/program page you verified them on, with the date you checked.
Program terms change and issuer pages sometimes lag behind changes, so
"checked on \<date\>" matters. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Disclaimer

Not financial advice. Card terms, earn rates, monthly caps, transfer
ratios, and program rules change — sometimes without much notice.
Preset ratios in this project are examples. Always confirm the live
terms in your own account and on official pages before you spend,
transfer (transfers are normally final), or redeem.

## Licence

[MIT](LICENSE) — free to use, copy, and modify.
