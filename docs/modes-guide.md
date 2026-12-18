# Playable Modes Guide

Every authoritative mode runs inside `core/` (`Ledger 1`) using signed 32-bit integer scaling (`1.0 === 65,536`), explicit step budgets, four event primitives (`Bind`, `Pop`, `Refuse`, `Collapse`), and a `SHA-256` receipt verified by `verifyLedgerReceipt`. Read-only formatters in `views/` (`Ledger 2`) project those logs without changing legality or hashes.

## 1. Linear Parity Shot (`core/parity-shot.mjs`)

- **Question for the learner:** Which 2-bit blocks appear in raw crossing parity (`floor(k * 92,682 / 65,536) mod 2`) compared to adjacent mod-2 switch bits?
- **Lab Bench Demo (Bill Nye Style):**
  *Picture a brass marble rolling across a ruler chopped into 65,536 click-stops per tile—no squishy floating-point guesswork allowed!* Every tick, we multiply the tick number `k` by `92,682` (our fixed-point stand-in for `sqrt(2)`), divide by `65,536` with integer floor, and ring two tiny desk bells:
  - **Bell 1 (`r_k = q_k mod 2`, Rote parity):** Rings `0` on an even tile, `1` on an odd tile. Across ticks `0..5`, the tape reads `010011`—and boom, **all four** 2-bit combinations (`00`, `01`, `10`, `11`) show up right away!
  - **Bell 2 (`d_k = r_k XOR r_{k-1}`, Sturmian switch):** Only rings `1` when the marble *flipped* parity since the last tick. Across ticks `1..5`, the tape reads `11010`—only **three** 2-bit blocks (`01`, `10`, `11`). Same marble, different question, different symbolic family!
  - **Now consider the fuel gauge:** Hand the marble `5` hop tickets (`budget: 5`) and ask for tick `6`. Does it crash or guess? Nope—it stops dead on the chalk line and stamps `Refuse(reason=BUDGET_EXCEEDED, budgetRemaining=0)` into the logbook, while the read-only `Ledger 2` bench reports polite `role="status"` text, a soft sine tone capped at `<= 850 Hz` (zero strobe, zero camera shake), and a 5-cell Unicode Braille bar (`U+2800`–`U+28FF`).
- **Run from the repo root:**
  ```bash
  node --input-type=module -e "
    import { DEFAULT_SQRT2_Q16, runParityShot } from './core/parity-shot.mjs';
    import { verifyLedgerReceipt } from './core/receipt-verifier.mjs';
    import { formatDualTape } from './views/dual-tape.mjs';
    import { formatCirclePhase } from './views/circle-phase.mjs';
    import { projectAccessibleReadout } from './views/accessible-readout.mjs';

    const shot = runParityShot({ slopeQ16: DEFAULT_SQRT2_Q16, budget: 5, requestedTicks: 6 });
    console.log('verified:', verifyLedgerReceipt(shot).valid);
    console.log(formatDualTape(shot).text);
    console.log(formatCirclePhase(shot).text);
    console.log(projectAccessibleReadout(shot).frames.at(-1));
  "
  ```
- **Expected outcome:**
  - `quotient` values for ticks `1..5` are `1, 2, 4, 5, 7`.
  - `rotePrefix` is `010011` (`00, 01, 10, 11` — all `4/4` 2-bit blocks seen).
  - `sturmianPrefix` is `11010` (`01, 10, 11` — `3/4` 2-bit blocks seen).
  - Requesting tick `6` under `budget: 5` appends `Refuse(reason=BUDGET_EXCEEDED, budgetRemaining=0)` and closes with `PARITY_SHOT_PARTIAL_ON_BUDGET`.
  - `views/circle-phase.mjs` shows `r_k = 0` and `sin>0 = 0` at tick `0`, then flipped `sin>0` labels for ticks `1..5`.
  - `views/accessible-readout.mjs` emits polite `role="status"` updates, sine frequencies capped at `<= 850 Hz`, `strobeAllowed: false`, `cameraShakeAllowed: false`, and 5-cell Unicode Braille bars (`U+2800`–`U+28FF`).

## 2. Quadratic Curved Slicer (`core/curved-shot.mjs`)

- **Question for the learner:** How do quotients and binary prefixes change when linear growth `k` is replaced by quadratic growth `k^2` under the same budget?
- **Lab Bench Demo (Bill Nye Style):**
  *Now crank the ramp into a parabola!* Instead of stepping evenly by `k`, we step by `k^2` (`1, 4, 9, 16, 25`), multiplying `k^2 * 92,682` in exact `BigInt` arithmetic before dividing by `65,536`. Watch the integer floor quotients jump—`1, 5, 12, 22, 35`—stretching the stride every single tick! Because `core/curved-shot.mjs` stamps the exact same event fields (`scaledProduct`, `quotient`, `r`, `d`, and `receiptSha256`), you can snap the same Braille bar, `<= 850 Hz` tone generator, and phase-circle viewer straight onto the curved experiment without changing a single screw in `views/`.
- **Run from the repo root:**
  ```bash
  node --input-type=module -e "
    import { DEFAULT_SQRT2_Q16 } from './core/parity-shot.mjs';
    import { runCurvedShot } from './core/curved-shot.mjs';
    import { formatBranchTree } from './views/branch-tree.mjs';

    const shot = runCurvedShot({ slopeQ16: DEFAULT_SQRT2_Q16, budget: 5, requestedTicks: 5 });
    console.log(formatBranchTree(shot).text);
  "
  ```
- **Expected outcome:**
  - `quotient` values for ticks `1..5` are `1, 5, 12, 22, 35`.
  - `rotePrefix` is `011001` and `sturmianPrefix` is `10101`.
  - Closes with `CURVED_SHOT_SETTLED` and reuses every `views/` module without altering `receiptSha256`.

## 3. Two-Cue Commutator (`core/dual-cue.mjs`)

- **Question for the learner:** Do two simultaneous `Q16.16` cue operators commute (`[A, B] = AB - BA = 0`), or does execution order split the table into two distinct futures?
- **Lab Bench Demo (Bill Nye Style):**
  *Try putting on your socks and then your shoes. Now try putting on your shoes and then your socks—science says you're going to notice the difference!* That difference is the **commutator**, `[A, B] = AB - BA`. Take state vector `[1, 3]` (stored at scale `65,536`), cue `A` = swap coordinates, and cue `B` = double `x`:
  - Run `A` then `B`: `[1, 3]` swaps to `[3, 1]`, then doubles `x` to `[6, 1]`.
  - Run `B` then `A`: `[1, 3]` doubles `x` to `[2, 3]`, then swaps to `[3, 2]`.
  Because `[A, B]` is **not** the zero matrix, the table refuses to pretend both orders match! It logs `Refuse(reason=NON_COMMUTING_ORDER_CONFLICT)` and pins **both** `branchAB` and `branchBA` to the bulletin board so you can inspect the fork with your own eyes or screen reader.
- **Run from the repo root:**
  ```bash
  node --input-type=module -e "
    import { Q16_SCALE } from './core/parity-shot.mjs';
    import { evaluateDualCue } from './core/dual-cue.mjs';
    import { formatBranchTree } from './views/branch-tree.mjs';

    const ONE = Q16_SCALE;
    const TWO = 2n * Q16_SCALE;
    const THREE = 3n * Q16_SCALE;
    const res = evaluateDualCue({
      cueA: [[0n, ONE], [ONE, 0n]],
      cueB: [[TWO, 0n], [0n, ONE]],
      stateVector: [ONE, THREE],
      budget: 2,
    });
    console.log(formatBranchTree(res).text);
  "
  ```
- **Expected outcome:**
  - Commuting pairs (`[A, B] = 0`) append `Pop` with `order=A_THEN_B_EQUIV_B_THEN_A` and close with `DUAL_CUE_COMMUTING_FUTURE`.
  - Non-commuting pairs append `Refuse(reason=NON_COMMUTING_ORDER_CONFLICT)`, record both `branchAB` and `branchBA`, and close with `DUAL_CUE_SPLIT_FUTURES`.
  - Passing `budget < 2` halts immediately with `Refuse(reason=BUDGET_EXCEEDED)`.

## 4. Sheaf Pocket Loop (`core/sheaf-loop.mjs`)

- **Question for the learner:** Around a closed cycle of linked rooms, do local restriction maps agree (`restrictTo * x_to - restrictFrom * x_from = 0`) on every edge?
- **Lab Bench Demo (Bill Nye Style):**
  *Think of three lab rooms—A, B, and C—connected by magnifying glass windows!* Room `A` reads `1`, Room `B` reads `2`, and Room `C` reads `1` (all scaled by `65,536`). Sounds mismatched until you check the glass on each doorway: window `ab` multiplies `A` by `2` (`2 * 1 = 2`) and `B` by `1` (`1 * 2 = 2`). Subtract them: `2 - 2 = 0`! Window `bc` gives `2 * 1 - 1 * 2 = 0`, and window `ca` gives `1 * 1 - 1 * 1 = 0`. Zero friction all the way around the loop—that is a vanishing cellular sheaf coboundary (`SHEAF_LOOP_CONSISTENT`). Tilt even one pane of glass out of scale and the coboundary turns nonzero, tripping `Refuse(reason=SHEAF_COBOUNDARY_MISMATCH)` on the exact doorway where the numbers stop lining up.
- **Run from the repo root:**
  ```bash
  node --input-type=module -e "
    import { Q16_SCALE } from './core/parity-shot.mjs';
    import { evaluateSheafLoop } from './core/sheaf-loop.mjs';
    import { formatBranchTree } from './views/branch-tree.mjs';

    const ONE = Q16_SCALE;
    const TWO = 2n * Q16_SCALE;
    const loop = evaluateSheafLoop({
      edges: [
        { id: 'ab', from: 'A', to: 'B', restrictFrom: TWO, restrictTo: ONE },
        { id: 'bc', from: 'B', to: 'C', restrictFrom: ONE, restrictTo: TWO },
        { id: 'ca', from: 'C', to: 'A', restrictFrom: ONE, restrictTo: ONE },
      ],
      stalkValues: { A: ONE, B: TWO, C: ONE },
      budget: 3,
    });
    console.log(formatBranchTree(loop).text);
  "
  ```
- **Expected outcome:**
  - Zero-friction closed cycles close with `SHEAF_LOOP_CONSISTENT`.
  - Nonzero edge friction emits `Refuse(reason=SHEAF_COBOUNDARY_MISMATCH)` and closes with `SHEAF_LOOP_FRICTION_REFUSED`.
  - Consistent open chains close with `SHEAF_PATH_OPEN`; missing room stalks emit `MISSING_ROOM_STALK`.

## 5. Non-Authoritative Sandbox (`sandbox/unsettled-scope.mjs`)

- **Lab Bench Demo (Bill Nye Style):**
  *Safety goggles on—this bench is behind yellow caution tape for a reason!* Put `1` token inside an open boundary where an inner rule wants to double it (`1 -> 2`) while an outer rule wants to snap the lid shut (`boundaryOpen: false`). Trigger the doubler first (`INNER_FIRST`) and you trap `2` tokens inside; snap the lid shut first (`BOUNDARY_FIRST`) and you trap `1` token inside. Same starting tray, two different endings (`confluent: false`)—which is why `authoritativeLedger1` stays `false` and the sandbox never touches `Ledger 1` `SHA-256` seals, while still obeying `BUDGET_EXCEEDED` when fuel hits zero.
- Kept strictly outside `core/` exports and `SHA-256` receipts (`status: 'NON_AUTHORITATIVE_UNSETTLED_SCOPE'`, `authoritativeLedger1: false`).
- Demonstrates why allowing an inner duplicating rule to race an outer boundary contraction breaks confluence (`INNER_FIRST` ends with `innerTokens: 2`, while `BOUNDARY_FIRST` ends with `innerTokens: 1`) while still halting cleanly under `BUDGET_EXCEEDED`.
