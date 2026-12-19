# 🎱 Admissible Billiards (Abandoned)

### 🪶 Meta Addendum: Author Dissent on *The Oregon Trail* (1971) 🐂

The disclaimer below was drafted with an LLM, and the human maintainer explicitly dissents from lumping ***The Oregon Trail* (1971)** into a list of boring math games that lied on the box. That cheap joke is a textbook example of how LLMs collapse context to land a punchline.

- 🏛️ **An epistemic and pedagogical titan:** *The Oregon Trail* is a masterpiece, not flashcards in a trench coat. It never bolted arithmetic quizzes onto a fake arcade wrapper—it turned coupled resource constraints (oxen, food, ammunition, clothing, weather, health, and river crossings) into lived decision-making under uncertainty.
- ⚖️ **Consequence over drill:** Losing an axle or misjudging rations hits because the simulation enforces irreversible trade-offs across time. You feel variance, compounding scarcity, and risk management directly inside the state loop instead of answering `7 × 8` to unlock the next screen.
- 🪞 **Why the LLM flattened it:** Asked for snappy examples of "boring math games," the model pattern-matched on school computer labs, rationing arithmetic, and the dysentery meme—projecting a rich multi-variable survival simulation onto a single 1D cliché (the exact observational collapse this repository and Flyxion's *Quadratic Invariants and Relational Distance* keep warning against).
- 🎯 **The actual bar:** *Admissible Billiards* in its current CLI state falls short not because it resembles *The Oregon Trail*, but because it does not yet come close to earning that comparison. The 2D table roadmap exists to move from static receipts toward a system where constraints are felt through play.


## 🎱 Honest Disclaimer: Not Actually Pool (Yet) 🚧

If you cloned this repo expecting chalk dust, bank shots, and sinking the eight-ball, put the cue stick down. Right now, *Admissible Billiards* is five Node terminal scripts printing integer arrays, `010011` bit strings, and polite `Refuse(BUDGET_EXCEEDED)` receipts while humming under `850 Hz`. 🔇

That puts it squarely inside a proud, deeply boring tradition of "math games" that lied on the box: 📦

- 🚀 ***Math Blaster* (1983):** Promised deep-space laser combat; delivered timed `7 × 8` flashcards with a jetpack bolted on.
- 👾 ***Number Munchers* (1986):** Framed as an arcade maze chase; actually made you dodge Troggs while sorting multiples of `6` on a green grid.
- 🐂 ***The Oregon Trail* (1971):** Sold frontier survival adventure; mostly taught resource rationing, rounding grief, and losing an axle right before dying of dysentery.
- 🧾 ***Admissible Billiards* (current branch):** Promises dynamical billiards and Spherepop Calculus; actually runs `BigInt` floor division, a `2×2` swap-and-scale matrix commutator, and three-room edge subtraction sealed with `SHA-256`.

### 🛠️ What Is Actually Useful Here Today

Underneath the pool-hall costume, the current codebase demonstrates a few concrete systems habits that transfer directly to auditing neural-network runtimes:

- 📜 **Execution trace vs. model quality:** Keeping `Ledger 1` (`Bind`, `Pop`, `Refuse`, `Collapse`) separate from `Ledger 2` renderers mirrors separating a declared computation graph from tensor math. A valid `SHA-256` receipt proves rule conformance, never learned understanding.
- 🚫 **Explicit causal refusals:** Recording blocked transitions as `Refuse` entries makes causal constraints inspectable instead of hiding them as silent zeros inside a matrix multiply.
- 💾 **Prefix-hash KV-cache validity:** Append-only logs (`H_1 <= H_2`) capture when cached intermediate states stay valid across replay.
- 🔢 **Bit-exact fixed-point thresholds:** Scaling by `Q16.16` (`1.0 === 65,536`) avoids borderline rounding drift across floating-point formats (`Float64` / `BFloat16`).
- ♿ **Accessible, low-stimulation readouts:** Polite `role="status"` announcements, `<= 850 Hz` tones, zero strobe, zero camera shake, and 5-cell Unicode Braille bars (`U+2800`–`U+28FF`) sit cleanly in `Ledger 2` without altering a single hash.

### 🧭 Where This Goes Next

Finishing extra CLI receipt flags is not the goal. The next trajectory puts an actual, playable 2D HTML5 canvas table on top of `Ledger 2` while keeping `Q16.16` integer determinism and calm sensory defaults intact:

1. 🪞 **Unfolded mirror room:** Aim real bank shots and toggle the reflected grid so a bouncing path snaps into one straight Euclidean line of identical length.
2. 📐 **Equal-area cushion gauges:** Swap right-triangle displacement overlays between squares, semicircles, and irregular similar shapes (`s²` scaling) while the summed area balance stays locked.
3. 🎯 **Live comparison lenses:** Score every shot side by side under Euclidean distance (power + aim), cosine similarity (aim only), and Jaccard distance across bumper/pocket sets visited, with raw wall crossings, `r_k` parity, and `d_k` switch bits updating as the ball rolls.
4. 🌌 **Hyperbolic bonus table:** Flip the quadratic signature (`cosh² η − sinh² η = 1`) so light-cone boundaries replace circular bank angles and players feel how changing one sign alters which pockets can be reached at all.


## 🎯 Purpose
Admissible Billiards turns append-only event logs, fixed-point bounces, and binary rail words into a playful teaching tool. Instead of guessing rounded floating-point angles, learners test which future paths stay legal under a fixed step budget.

## 🧱 Core Design
- 🔒 **State layer (`Ledger 1`):** Runs signed 32-bit `Q16.16` integer math (`1.0 === 65,536`), checks sheaf loop consistency and cue commutators (`[A, B] = AB - BA`), appends `Bind`, `Pop`, `Refuse`, and `Collapse` events, and seals turns with `SHA-256` receipts.
- 🎨 **View layer (`Ledger 2`):** Draws unfolded tables, modulo-2 phase circles, dual bit tapes, soft audio capped at `850 Hz` with zero strobe or camera shake, polite `aria-live` status announcements, and 5-cell Unicode Braille radar bars.
- ⏱️ **Bounded turns:** Halts every shot cleanly with `Refuse(BUDGET_EXCEEDED)` when remaining steps hit zero.
- 🔍 **Honest scope:** Keeps settled scope play apart from experimental scope sandboxes and unrun proof sketches.

## 🗂️ Repository Scaffolding
```text
admissible-billiards/
├── README.md
├── docs/       # preprint spec, mathematical appendix, mode guides
├── core/       # append-only log, Q16.16 integer physics, slope coders
├── views/      # twin tape, branch tree, circle phase, audio/Braille bridge
├── sandbox/    # experimental scope rules kept outside core
└── checks/     # deterministic unit checks and standalone proof notes
```
## 🧸 Explain It Like I'm 5

Imagine a magic pool table with a notebook glued to the side. Every time you tap a marble, the notebook writes down what happened in pen—nobody ever gets to erase a page.

- 🎟️ **You get a handful of hop tickets:** Before a marble rolls, you hand it a small stack of tickets (like 5 hops). Each bounce uses 1 ticket. When the tickets run out, the marble stops right there and the notebook writes: *"Out of tickets!"*
- 📏 **Whole steps only, no messy guessing:** Instead of guessing tiny blurry fractions, the table chops every tile into 65,536 tiny Lego clicks. If your friend plays the same shot on a different computer, the marble lands on the exact same click every single time.
- 🥁 **Two drumbeats on the rails:** Whenever the marble crosses a line, it taps a drum:
  - The **first drum** tells you whether the marble is on an even side (`0`) or an odd side (`1`).
  - The **second drum** only taps `1` when the side just flipped from the step before, and taps `0` when it stayed the same.
- 🚦 **Four simple notebook stickers:** Every turn only uses four stickers—**Link** (tie two ideas together), **Pick** (take one allowed hop), **Nope** (block a hop that breaks a rule and say why), and **Peek** (read the finished story).
- 🎨 **The rulebook and the paint box live in different rooms:** One room decides which hops are allowed. Another room draws pretty lines, plays soft low hums (no bright flashes or shaky screen), reads updates out loud, and shows bumpy Braille dots. Changing the paint never changes the rules.
- 🤖 **What this has to do with smart computers (neural networks):** A smart computer is a bit like a giant marble machine. Keeping a clean notebook lets you check which paths were allowed, reuse old notes when nothing earlier changed, and let a talking helper explain the game afterward without sneaking in to move the marbles.

---

## 🧪 Practical Accessible Example (6-Tick Parity Shot)
Suppose a player fires a linear shot with slope `sqrt(2)` stored in `Q16.16` as `alpha_hat = 92,682` (`S = 65,536`) and step budget `B = 5`. Each tick computes `q_k = floor(k * 92,682 / 65,536)` and raw parity `r_k = q_k mod 2`, while adjacent switch bits compute `d_k = (r_k - r_{k-1}) mod 2`:

| Tick `k` | `k * 92,682` | `q_k` | Rote parity `r_k` | Sturmian switch `d_k` | Event |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `0` | `0` | `0` | `0` | `-` | `Bind(slope=92682, B=5)` |
| `1` | `92,682` | `1` | `1` | `1` | `Pop(tick=1, r=1, d=1)` |
| `2` | `185,364` | `2` | `0` | `1` | `Pop(tick=2, r=0, d=1)` |
| `3` | `278,046` | `4` | `0` | `0` | `Pop(tick=3, r=0, d=0)` |
| `4` | `370,728` | `5` | `1` | `1` | `Pop(tick=4, r=1, d=1)` |
| `5` | `463,410` | `7` | `1` | `0` | `Pop(tick=5, r=1, d=0)` + `Collapse` |

- 👀 **Visual tape:** Raw parity reads `010011` (Rote prefix) right above switch bits `11010` (Sturmian difference prefix). If the player requests a tick `6` without raising `B`, the log appends `Refuse(BUDGET_EXCEEDED)`.
- 🔊 **Non-visual & low-stimulation readout (`Ledger 2`):** A screen reader receives polite status updates (`role="status"`, `aria-live="polite"`) such as `"Tick 3: parity 0, switch 0, bearing 0, budget left 2"`, paired with a soft tone at or below `850 Hz` and a 5-cell Unicode Braille bar (`U+2800`–`U+28FF`) tracking position without flashing visuals.

## 🧠 What This Means for Neural Networks
- 📜 **Structure vs. execution:** Just as `spherepop-llm` separates a declared computation graph and its event log (`Bind`, `Pop`, `Refuse`, `Collapse`) from PyTorch tensor arithmetic, this game separates which transitions are admissible from how a view renders them. A valid event history proves structural conformance, not numerical precision or learned understanding.
- 🚫 **Causal masks as explicit refusals:** In a transformer, causal masking blocks future tokens from feeding into earlier positions. In event-history terms, each blocked dependency is an explicit `Refuse` record rather than a silent zero buried inside a matrix multiply.
- 💾 **Cache validity under prefix invariance:** Key-value caching only stays valid when earlier dependencies have not changed. Because `Ledger 1` logs are append-only (`H_1 <= H_2`), retained values match replay whenever the prefix hash matches.
- 🔢 **Discretization and rounding drift:** Floating-point rounding and `Float64`/`BFloat16` underflow can shift borderline thresholds across hardware, whereas exact integer scaling (`Q16.16`) makes every branch repeatable bit-for-bit.
- 🧭 **Read-only LLM commentary:** Structural program checks in `spherepop-llm` cover the baseline transformer (including multi-query and grouped-query attention), not latent attention, mixture-of-experts, or multi-token prediction layers. Any LLM referee therefore sits strictly in `Ledger 2`, explaining sealed receipts after a turn without deciding legality.

## 🙏 Lineage & Author Acknowledgements
- **Borealis Serenity Hedling (`Borealiscodes`):** Maintainer of `ndh-game-dev-kit` (two-layer `Ledger 1`/`Ledger 2` split, `Q16.16` math toys, and `07-sensory-regulation-envelope` / `08-nonvisual-spatial-bridge`), the `spherepop-llm` research fork, and `Spherepop-proof-attempt` (restriction map and open proof obligations).
- **Flyxion (`@standardgalactic`):** Author of `spherepop-llm` (*Language Model Construction in SpherePOP*), *Beyond Parentheses* (December 2026), and symplectic phase-space and topological formulations developed alongside `NDH-Meta-Systems`.
- **Serhii Herasymov (`xcontcom`):** Author of [`billiard-fractals`](https://github.com) (including commit `5563000` distinguishing complementary-symmetric Rote sequences, Sturmian first differences, and positive-sine label polarity) and co-evolutionary cellular automata in `initial-state-evolution`.
- **Dom (`EternitiesAi`):** Foundational modular skill architecture and the *Ten Laws of Game Development* via `EternitiesAi/ai-game-dev-kit`.
