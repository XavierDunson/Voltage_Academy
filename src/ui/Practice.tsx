import { useMemo, useState, type FormEvent } from "react";
import type { ChoiceStep, Problem } from "../course/types";
import { gradeAnswer, toleranceFor } from "../lib/answers";
import { evalWithVars } from "../lib/expr";
import { fill } from "../lib/format";
import { progressStore, solutionUnlocked, starsForHints, xpForHints } from "../lib/progress";
import { freshSeed, makeRng } from "../lib/rng";
import { Rich } from "./math";
import { Schematic } from "./schematic";

export function Practice({
  lessonKey,
  problems,
  onClear,
  gateSolution = false,
  gateHints = false,
  accentCheck = false,
}: {
  lessonKey: string;
  problems: Problem[];
  onClear: (summary?: { earnedSteps: number }) => void;
  /** Chapter 5 and the field chapters: the solution stays shut until the learner has tried once, and opening it spends the problem's star (no XP). */
  gateSolution?: boolean;
  /** Field chapters: hints stay shut until the learner has tried once. */
  gateHints?: boolean;
  /** The one accent pill in the view. Other buttons stay ink. */
  accentCheck?: boolean;
}) {
  const [seed, setSeed] = useState(() => freshSeed());
  const [problemIndex, setProblemIndex] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const [hints, setHints] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [voided, setVoided] = useState(false);
  const [earnedAny, setEarnedAny] = useState(false);
  const [bank, setBank] = useState(0);
  const [earnedSteps, setEarnedSteps] = useState(0);
  const [input, setInput] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [tone, setTone] = useState<"wrong" | "good" | null>(null);
  const [cleared, setCleared] = useState(false);

  const problem = problems[problemIndex]!;
  const vars = useMemo(() => problem.generate(makeRng(seed + problemIndex * 997)), [problem, seed, problemIndex]);
  const step = problem.steps[stepIndex]!;
  const schematic = problem.schematic?.(vars);

  function resetStep() {
    setHints(0);
    setAttempts(0);
    setRevealed(false);
    setInput("");
    setFeedback(null);
    setTone(null);
  }

  function finishStep(countThis: boolean, voidedNow: boolean) {
    const earnedThisStep = countThis && !revealed;
    const earnedNow = earnedAny || earnedThisStep;
    if (earnedThisStep) setEarnedAny(true);
    const gained = !voidedNow && countThis ? xpForHints(hints, false) : 0;
    const total = voidedNow ? 0 : bank + gained;
    const nextEarned = countThis && !voidedNow ? earnedSteps + 1 : earnedSteps;
    setEarnedSteps(nextEarned);
    const lastStep = stepIndex + 1 >= problem.steps.length;
    if (!lastStep) {
      setBank(total);
      setStepIndex((n) => n + 1);
      resetStep();
      return;
    }
    progressStore.award(`${lessonKey}:${problem.id}:${seed}`, total);
    const lastProblem = problemIndex + 1 >= problems.length;
    if (!lastProblem) {
      setProblemIndex((n) => n + 1);
      setStepIndex(0);
      setBank(0);
      setVoided(false);
      resetStep();
      return;
    }
    setCleared(true);
    setFeedback(voidedNow ? "No XP for this one. New numbers are there when you want the points." : `Problem clear. +${total} XP.`);
    setTone("good");
    onClear(earnedNow);
    onClear({ earnedSteps: nextEarned });
  }

  function submitNumber(event: FormEvent) {
    event.preventDefault();
    if (step.kind !== "number") return;
    setAttempts((count) => count + 1);
    let expected = 0;
    let mistakes: { value: number; message: string }[] = [];
    try {
      expected = evalWithVars(step.expect, vars);
      mistakes = (step.mistakes ?? []).map((mistake) => ({
        value: evalWithVars(mistake.value, vars),
        message: fill(mistake.message, vars),
      }));
    } catch {
      setFeedback("This step's answer key failed to evaluate. That's on the lesson, not on you.");
      setTone("wrong");
      return;
    }
    const graded = gradeAnswer(
      input,
      expected,
      {
        unit: step.unit,
        abs: step.abs !== undefined ? step.abs : step.unit === "deg" ? undefined : toleranceFor(expected),
      },
      mistakes,
    );
    if (graded.status === "correct") {
      setFeedback("That's the one.");
      setTone("good");
      finishStep(true, voided);
      return;
    }
    setFeedback(graded.message);
    setTone("wrong");
  }

  function choose(choice: ChoiceStep, id: string) {
    setAttempts((count) => count + 1);
    if (id === choice.correct) {
      setFeedback("That's the one.");
      setTone("good");
      finishStep(true, voided);
      return;
    }
    setFeedback(fill(choice.wrong[id] ?? "Not that one. Look at what the step is actually asking.", vars));
    setTone("wrong");
  }

  function openHint() {
    if (gateHints && attempts < 1) return;
    if (hints >= 3) return;
    setHints((n) => n + 1);
    progressStore.noteHint();
  }

  function showSolution() {
    if (!solutionUnlocked(attempts, gateSolution)) {
      setFeedback("Try an answer once before the solution opens. A guess counts.");
      setTone("wrong");
      return;
    }
    setRevealed(true);
    setVoided(true);
    progressStore.noteReveal();
    setFeedback(
      gateSolution
        ? "Solution's open. That spends this problem's star: no XP. You can continue, or take new numbers and solve it yourself."
        : "Solution's open. This problem won't pay XP. You can still continue, or take new numbers and solve it yourself.",
    );
    setTone("wrong");
  }

  if (cleared) {
    return (
      <section className="practice done-card">
        <h3>Lesson problems cleared</h3>
        <p>{feedback}</p>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setSeed(freshSeed());
            setProblemIndex(0);
            setStepIndex(0);
            setBank(0);
            setEarnedSteps(0);
            setVoided(false);
            setEarnedAny(false);
            setCleared(false);
            resetStep();
          }}
        >
          New numbers
        </button>
      </section>
    );
  }

  const stars = starsForHints(hints, revealed);
  return (
    <section className="practice">
      <header className="practice-head">
        <p className="kicker">
          {problem.title} · step {stepIndex + 1} of {problem.steps.length}
        </p>
        <h3>{problem.title}</h3>
        {gateHints ? (
          <p className="stars" aria-label={`${stars} of 3 stars`}>
            {"★".repeat(stars)}
            {"☆".repeat(3 - stars)}
          </p>
        ) : null}
        <Rich text={fill(problem.intro, vars)} />
      </header>
      {schematic ? <Schematic spec={schematic} /> : null}
      <div className="prompt">
        <Rich text={fill(step.prompt, vars)} />
      </div>
      {step.kind === "number" ? (
        <form onSubmit={submitNumber} className="answer-row">
          <label>
            Your answer
            <input value={input} onChange={(event) => setInput(event.target.value)} inputMode="decimal" autoComplete="off" placeholder={step.unit ? `number in ${step.unit}` : "number"} />
          </label>
          <button type="submit" className={accentCheck ? "btn accent" : "btn primary"}>
            Check
          </button>
        </form>
      ) : (
        <div className="choices">
          {shuffled(step, seed, stepIndex).map((choice) => (
            <button key={choice.id} type="button" className="choice" data-choice={choice.id} onClick={() => choose(step, choice.id)}>
              {fill(choice.label, vars)}
            </button>
          ))}
        </div>
      )}
      {feedback ? (
        <p className={tone === "good" ? "feedback good" : "feedback"} role="status">
          {feedback}
        </p>
      ) : null}
      <div className="hint-row">
        <button type="button" className="btn ghost" onClick={openHint} disabled={hints >= 3 || (gateHints && attempts < 1)}>
          Hint {Math.min(hints + 1, 3)}
        </button>
        <button type="button" className="btn danger-quiet" onClick={showSolution} disabled={!solutionUnlocked(attempts, gateSolution)}>
          {gateSolution ? "Show me (spends the star)" : "Show me the solution"}
        </button>
        <button
          type="button"
          className="btn ghost"
          onClick={() => {
            setSeed(freshSeed());
            setProblemIndex(0);
            setStepIndex(0);
            setBank(0);
            setEarnedSteps(0);
            setVoided(false);
            setEarnedAny(false);
            resetStep();
          }}
        >
          New numbers
        </button>
      </div>
      {hints > 0 ? (
        <ol className="hints">
          {step.hints.slice(0, hints).map((hint, index) => (
            <li key={index}>
              <strong>Hint {index + 1}.</strong> {fill(hint, vars)}
            </li>
          ))}
        </ol>
      ) : (
        <p className="hint-note">
          {gateHints
            ? "Try an answer before a hint. Hints then go from a nudge, to the rule, to the setup. Each one pays less XP. Show me, after a try, spends the star."
            : "Hints narrow it down. The first is how to think, the second names the rule, the third sets up the arithmetic. Each one pays less XP."}
        </p>
      )}
      {revealed ? (
        <div className="solution">
          <p className="kicker">Worked solution · no XP</p>
          <Rich text={fill(step.solution, vars)} />
          <button type="button" className="btn" onClick={() => finishStep(false, true)}>
            Continue without XP
          </button>
        </div>
      ) : null}
    </section>
  );
}

function shuffled(step: ChoiceStep, seed: number, stepIndex: number) {
  const rng = makeRng(seed + stepIndex * 17 + 3);
  const copy = [...step.choices];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = rng.int(0, i);
    const tmp = copy[i]!;
    copy[i] = copy[j]!;
    copy[j] = tmp;
  }
  return copy;
}
