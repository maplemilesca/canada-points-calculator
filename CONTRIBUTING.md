# Contributing

Thanks for helping. This is an early-stage project, so small, clear
contributions are perfect.

## Correcting a rate, cap, or ratio

Program terms change, and issuer pages sometimes lag behind. If you
correct a number:

1. Link the official issuer or program page you verified it on.
2. State the date you checked it.
3. Update the preset or example and add/adjust a test if the behaviour
   changed.

## Code changes

- Keep it dependency-free: plain HTML, CSS, and JavaScript.
- Calculation logic belongs in `calculator.js` as pure functions.
- Run `npm test` before opening a pull request; CI runs the same tests.
- Keep the page accessible: labels on every input, live-region results,
  visible focus, and support for light and dark mode.
- Plain language wins. If a label needs jargon, explain it in the hint
  text under the heading.

## Translations

A French (fr-CA) version is on the roadmap. If you'd like to help,
open an issue first so we can agree on the structure.
