# Preprint Analysis: Admissible Billiards, Neural Network Analogies, and Why a Real 2D Table Teaches More

**Date:** December 19, 2026
**Session Scope:** Zero-prior analysis built strictly from artifacts and text pasted in this thread.

## 1. Provenance and Inputs

No external web lookups, cloned repositories, or unpasted files were inspected. This analysis rests on the materials supplied in conversation:

- **Artifact A (PDF manuscript):** Flyxion, *Quadratic Invariants and Relational Distance* (December 2026, 30 pages), covering trigonometric projections, coordinate independence, inner products, normalization (cosine, Hamming, Jaccard, Sørensen–Dice), Lorentzian signature change, observational equivalence, and representational vs. operational vs. structural novelty.
- **Artifact B (repository snapshot & pasted guide):** Captured README page and pasted *Playable Modes Guide* for `Borealiscodes/admissible-billiards` (MIT license, 31 commits), detailing `Ledger 1` (`core/`), `Ledger 2` (`views/`), `sandbox/unsettled-scope.mjs`, and five Node CLI examples.
- **Excluded artifact:** An unrelated parked-domain page for `sveltekit-prerender` returned alongside the link fetch is omitted from analysis.

## 2. Verdict Up Front: Zero Pool, Maximum CLI Receipt

Despite the name *Admissible Billiards* and the pool-table metaphors in its guide, there is no cue stick, no felt table, no aiming angle, no cushion collision loop, and no way to sink a ball. Playing a turn means pasting a `node --input-type=module -e "..."` snippet into a terminal and inspecting arrays of integers (`1, 2, 4, 5, 7`), short bit strings (`010011` and `11010`), branch labels, polite `role="status"` text, 5-cell Unicode Braille bars (`U+2800`–`U+28FF`), and a soft sine tone capped at `<= 850 Hz` with zero strobe and zero camera shake. When step tickets run out, it prints `Refuse(BUDGET_EXCEEDED)`.

As a game of billiards, it is completely unfun. In the terms of Flyxion's Section 20 (*The Manufacture of Mathematical Astonishment*), the playful "Lab Bench Demo (Bill Nye Style)" framing ("brass marble," "hop tickets," "magnifying glass windows," "yellow caution tape") wraps five compact integer checks in lively prose. Unlike hype that pretends basic math is a hidden cosmic secret, the README openly labels the project "Under Construction" and keeps its scope modest—yet the gap between the pool-hall title and printing `SHA-256` receipts in Node remains hard to miss.

## 3. Mapping the Five Modes Through Flyxion's Paper

| Mode | Exact arithmetic in `core/` or `sandbox/` | Relation to Flyxion (December 2026) |
| :--- | :--- | :--- |
| **1. Linear Parity Shot** (`core/parity-shot.mjs`) | Computes `q_k = floor(k * 92,682 / 65,536)` (`92,682` approximates `sqrt(2) * 65,536`), raw parity `r_k = q_k mod 2` (`010011`, `4/4` two-bit blocks), and switch bits `d_k = r_k XOR r_{k-1}` (`11010`, `3/4` two-bit blocks), halting at `budget: 5`. | **Projection & observational equivalence (Section 15):** The chain `q_k -> r_k -> d_k` discards detail at each step, mirroring `t -> (cos t, sin t) -> sin t`. Different projections of one integer sequence expose different symbolic blocks. |
| **2. Quadratic Curved Slicer** (`core/curved-shot.mjs`) | Replaces linear `k` with `k^2` (`1, 4, 9, 16, 25`) using `BigInt` products before dividing by `65,536`, giving quotients `1, 5, 12, 22, 35`, `rotePrefix = 011001`, and `sturmianPrefix = 10101`. | **Shared viewer vs. shared structure (Sections 1 & 17):** Plugging a quadratic ramp into the same `views/` formatters proves interface compatibility (`quotient`, `r`, `d`, `receiptSha256`), not geometric equivalence. |
| **3. Two-Cue Commutator** (`core/dual-cue.mjs`) | Applies `2x2` `BigInt` matrices `A` (swap coordinates) and `B` (double `x`) to `[1, 3]` (scaled by `65,536`): `AB` gives `[6, 1]` and `BA` gives `[3, 2]`. Since `[A, B] = AB - BA != 0`, logs `NON_COMMUTING_ORDER_CONFLICT` and retains both branches. | **Non-commuting operators vs. abelian rotation (Section 3):** Planar rotations commute (`R(theta)R(phi) = R(theta + phi)`) and preserve Euclidean length. Swapping coordinates and scaling `x` breaks both length invariance and order independence. |
| **4. Sheaf Pocket Loop** (`core/sheaf-loop.mjs`) | Checks `restrictTo * x_to - restrictFrom * x_from = 0` on edges `ab`, `bc`, and `ca` with stalks `A = 1, B = 2, C = 1` and edge factors `(2, 1)`, `(1, 2)`, `(1, 1)`, emitting `SHEAF_LOOP_CONSISTENT` at zero friction or `SHEAF_COBOUNDARY_MISMATCH` otherwise. | **Path consistency around a cycle (Sections 6 & 17):** Just as passive coordinate rescalings must agree after traversing a closed loop, vanishing edge differences verify local scaling compatibility around `A -> B -> C -> A`. |
| **5. Unsettled Scope** (`sandbox/unsettled-scope.mjs`) | Races an inner doubler (`1 -> 2`) against closing the boundary (`boundaryOpen: false`): `INNER_FIRST` traps `2` tokens while `BOUNDARY_FIRST` traps `1` (`confluent: false`). Held outside `Ledger 1` `SHA-256` seals. | **Order-dependent split:** Identical initial state diverges under rule scheduling; isolating it in `sandbox/` avoids presenting non-confluent state as settled fact. |

## 4. What It Actually Teaches About Neural Networks

Stripped of billiard language, the repository is a small systems lesson about **auditing execution traces around neural networks**, not training or understanding weights:

1. **Structural trace vs. numerical or semantic validity:** Separating `Ledger 1` (`Bind`, `Pop`, `Refuse`, `Collapse`) from `Ledger 2` views mirrors separating a declared computation graph from PyTorch tensor math. A verified `SHA-256` receipt proves a log followed declared transition rules—never that a model learned accurately or reasoned soundly.
2. **Causal masking as explicit refusal:** Rather than burying blocked future dependencies as silent zeros inside matrix multiplication, modeling forbidden edges as explicit `Refuse` entries makes causal constraints inspectable.
3. **Prefix-hash validity for KV caching:** Append-only history (`H_1 <= H_2`) states the exact condition under which cached key-value tensors stay valid: cached outputs match fresh replay only when the preceding prefix hash is unchanged.
4. **Threshold drift across numeric formats:** Comparing `Float64` / `BFloat16` rounding against fixed `Q16.16` integer scaling (`1.0 === 65,536`) shows why borderline threshold checks can diverge across hardware when floating-point rounding shifts a sign or floor boundary.
5. **Read-only LLM commentary:** Because the README notes that structural checks in `spherepop-llm` cover baseline transformers (including multi-query and grouped-query attention) rather than latent attention, mixture-of-experts, or multi-token prediction layers, any LLM narrator belongs strictly in `Ledger 2`—explaining sealed receipts after execution instead of deciding which transitions are legal.

In Flyxion's vocabulary (Section 14, *Normalization as an Epistemic Commitment*), choosing `floor(x * 65,536) mod 2` or `BFloat16` rounding is never a neutral implementation detail; it decides which borderline states merge into the same equivalence class.

## 5. Where It Fails to Teach the Calculus — and Why Finishing It Barely Matters

As an introduction to "Spherepop Calculus" or continuous calculus, the five scripts fall short in four concrete ways:

- **No continuous limit or derivative intuition:** Replacing `k` with `k^2` compares two discrete floor sequences at five integer ticks (`k = 1..5`). It never shows difference quotients shrinking toward a tangent slope or why unit-frequency rotation obeys `d/dx (cos x, sin x) = K (cos x, sin x)` (Flyxion, Section 3).
- **No dynamical flow or reflection geometry:** Calling `floor(k * 92,682 / 65,536) mod 2` a "shot" hides the unfolded square grid whose wall crossings produce Sturmian cutting sequences in the first place. Learners read output bits without ever seeing the line cross horizontal and vertical grid lines.
- **No metric or inner-product structure:** None of the five modes computes a Euclidean distance `||u - v||^2`, a law-of-cosines angle, a cosine vs. Jaccard normalization comparison, or a Minkowski interval `c^2 dt^2 - dx^2`.
- **Opaque calculus jargon:** Terms like *Spherepop Calculus*, *sheaf coboundary*, and *non-confluent scope* appear as labels on tiny arithmetic checks (`2 * 1 - 1 * 2 = 0` and racing `1 -> 2` against a boolean flag) without building the machinery that earns those names.

Polishing `admissible-billiards` until every checkbox turns green would yield almost zero marginal insight (`Delta I(R | K)` in Flyxion's Section 20). The `Ledger 1` / `Ledger 2` boundary and `SHA-256` receipt verifier already work in the snippets shown; adding more CLI flags or extra hash-sealed toy modes only multiplies representational artifacts (`V = sum k_i` in Flyxion's Section 18) without adding a single new mathematical invariant.

## 6. Designing an Actual 2D Billiards Game That Teaches Math and Flyxion's Paper

Because `Ledger 2` is already decoupled from `Ledger 1`, nothing stops a real, playable 2D HTML5 canvas table from sitting on top of exact `Q16.16` integer arithmetic—turning Flyxion's four operations into mechanics a player actually feels with a mouse or keyboard:

1. **Unfolded mirror room (coordinate change, Section 6):** Aim and shoot a cue ball across a rectangular table while a toggle unfolds mirror copies of the table into a flat grid. The curved-looking bank path snaps into one straight line of identical Euclidean length—letting players see directly that reflecting coordinates changes the picture while preserving distance.
2. **Equal-area cushion gauges (figure change, Section 4):** On right-triangle corner pockets or bumper rebounds, toggle the visual overlays on the two leg displacements and hypotenuse path between squares, semicircles, and irregular polygons scaled by `s^2`. The summed area gauge stays balanced regardless of shape.
3. **Live scoring lenses (normalization & observational equivalence, Sections 8–15):** After each shot, compare target shots and player shots under three live meters side by side: Euclidean distance (cares about speed and power), cosine similarity (ignores shot power, tracks only aim angle), and Jaccard distance over pocket/bumper sets visited (`|A triangle B| / |A union B|`). Add a wall-crossing strip along the bottom rail showing the raw grid crossing, `r_k` parity, and `d_k` switch bits *while* the ball bounces so `t -> (cos t, sin t) -> sin t` is visible in real time.
4. **Signature-flip bonus table (signature change, Section 16):** Unlock a relativistic table mode where cushions obey hyperbolic boost rules (`cosh^2 eta - sinh^2 eta = 1`) and a light-cone boundary replaces the circular bank angle. Players immediately feel why flipping one sign changes which targets are reachable at all—turning Flyxion's distinction between coordinate change and signature change into playable muscle memory.
5. **Accessibility kept intact:** Preserve the existing calm sensory defaults (`<= 850 Hz` soft collision pings, zero strobe, zero camera shake, polite `aria-live` shot summaries, and 5-cell Braille position indicators) as toggleable `Ledger 2` layers on top of a genuinely fun physics loop.
