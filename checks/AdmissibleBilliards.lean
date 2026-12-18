/-
  Standalone discrete toy sketch for Admissible Billiards (pure Init, zero Mathlib).
  Epistemic status: unexecuted in GitHub CI; models finite Nat arithmetic only,
  not full Spherepop confluence or continuous real manifolds.
-/

namespace AdmissibleBilliards

def q16Scale : Nat := 65536
def defaultSqrt2Q16 : Nat := 92682

inductive RefuseReason where
  | budgetExceeded
  deriving Repr, DecidableEq

inductive StepOutcome where
  | pop (tick quotient roteParity sturmianSwitch budgetRemaining : Nat)
  | refuse (tick : Nat) (reason : RefuseReason) (budgetRemaining : Nat)
  deriving Repr, DecidableEq

def parityBit (quotient : Nat) : Nat :=
  quotient % 2

def switchBit (prevParity currParity : Nat) : Nat :=
  (prevParity + currParity) % 2

def stepTick (slopeQ16 tick prevParity budget : Nat) : StepOutcome :=
  match budget with
  | 0 => StepOutcome.refuse tick RefuseReason.budgetExceeded 0
  | b + 1 =>
      let q := (tick * slopeQ16) / q16Scale
      let r := parityBit q
      let d := switchBit prevParity r
      StepOutcome.pop tick q r d b

theorem zero_budget_refuses (slopeQ16 tick prevParity : Nat) :
    stepTick slopeQ16 tick prevParity 0 =
      StepOutcome.refuse tick RefuseReason.budgetExceeded 0 := by
  rfl

theorem parityBit_lt_two (q : Nat) : parityBit q < 2 := by
  exact Nat.mod_lt q (by decide)

theorem switchBit_lt_two (prevParity currParity : Nat) :
    switchBit prevParity currParity < 2 := by
  exact Nat.mod_lt (prevParity + currParity) (by decide)

theorem worked_tick_1 :
    stepTick defaultSqrt2Q16 1 0 5 = StepOutcome.pop 1 1 1 1 4 := by
  decide

theorem worked_tick_2 :
    stepTick defaultSqrt2Q16 2 1 4 = StepOutcome.pop 2 2 0 1 3 := by
  decide

theorem worked_tick_3 :
    stepTick defaultSqrt2Q16 3 0 3 = StepOutcome.pop 3 4 0 0 2 := by
  decide

theorem worked_tick_4 :
    stepTick defaultSqrt2Q16 4 0 2 = StepOutcome.pop 4 5 1 1 1 := by
  decide

theorem worked_tick_5 :
    stepTick defaultSqrt2Q16 5 1 1 = StepOutcome.pop 5 7 1 0 0 := by
  decide

theorem worked_tick_6_refused :
    stepTick defaultSqrt2Q16 6 1 0 =
      StepOutcome.refuse 6 RefuseReason.budgetExceeded 0 := by
  rfl

end AdmissibleBilliards
