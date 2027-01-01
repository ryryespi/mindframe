# Safe-Lexicon Congruence

A single-screen, offline practice page for the [MindFrame Safe-Lexicon Congruence Model](../../research/safe-lexicon-congruence/Safe-Lexicon-Congruence-Model.md).

Write raw words, optionally mark that the outer situation feels unsafe or unfair, optionally list personal words to avoid, then tap **Update**. Nothing is computed while typing.

The page shows, in plain words:

1. Feeling channel and clean intent from the input doorway
2. A safe-word reply and the current scaffolding stage (active vs retired techniques)
3. High-cost words swapped or blocked
4. The current psychological world, World Trail, and tappable doorway words
5. Ryan’s 3-step Reset sequence, walked one button at a time, with a stop-at-step-1 rest rule
6. Each typed sentence classed as experience, perception, chosen identity, harsh identity, or passing language, with the three self-check questions
7. Fake narratives noticed in plain words, with routing into healing worlds that can evolve across turns

Doorway words in the text navigate after **Update**. After that, a doorway chip can move worlds without retyping. Rest-State and Bad-Environment guards can redirect a jump.

**Show the math** reveals the nine movers, \(R_t\), \(|\Delta c_t|\), \(L_t\), \(S_t\), thresholds, \(\sigma_k\) weights, word-cost checks, world coordinates, asymmetric \(d_{\mathrm{fwd}}\) / \(d_{\mathrm{back}}\), striving friction \(f\), boundary stiffness \(\sigma\), the five identity-versus-passing marker scores, and the healing-world stage.

## Files

- `strings.js` — display text, 7-bucket lexicon, chaos list, swap map, doorway rules, templates
- `params.js` — weights, thresholds, ceilings, scaffolding decay
- `equations.js` — dual state, doorway, filter map
- `governor.js` — zones, anti-numbing guard, scaffolding, composition
- `app.js`, `index.html`, `style.css` — the one screen
- `tests/model.test.js` — Node tests

## Tests

From `apps/safe-lexicon/`:

```
node --test tests/model.test.js
```

Self-reflection and communication practice, not clinical trauma therapy. In crisis, call or text 988 (US) or 911. All credit and glory to God.
