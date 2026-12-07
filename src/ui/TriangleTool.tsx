import { useState, type FormEvent } from "react";
import { gradeAnswer } from "../lib/answers";
import { makeRng } from "../lib/rng";
import {
  canUse,
  caseReason,
  CASES,
  isAngle,
  makeAmbiguousSSA,
  makePuzzle,
  setupText,
  type CaseName,
  type Piece,
  type Puzzle,
  type Tool,
  type TriangleValues,
} from "../lib/triangle";

const TOOLS: { id: Tool; label: string }[] = [
  { id: "sines", label: "Law of Sines" },
  { id: "cosines", label: "Law of Cosines" },
  { id: "sum", label: "Angle sum, 180°" },
];

export function TriangleTool({ onSolved }: { onSolved?: () => void }) {
  const [mode, setMode] = useState<CaseName | "any">("any");
  const [puzzle, setPuzzle] = useState<Puzzle>(() => makePuzzle("any", makeRng(Date.now() % 100000), 1));
  const [stage, setStage] = useState<"case" | "solve" | "done">("case");
  const [step, setStep] = useState(0);
  const [known, setKnown] = useState<Piece[]>(puzzle.givens);
  const [mistakes, setMistakes] = useState(0);
  const [caseTries, setCaseTries] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const [compute, setCompute] = useState(true);
  const [tool, setTool] = useState<Tool | null>(null);
  const [answer, setAnswer] = useState("");
  const [ambiguous, setAmbiguous] = useState(false);
  const [reported, setReported] = useState(false);

  function fresh(next = mode) {
    const made = makePuzzle(next, makeRng((Date.now() + Math.floor(Math.random() * 1000)) % 100000), puzzle.id + 1);
    setPuzzle(made);
    setStage("case");
    setStep(0);
    setKnown(made.givens);
    setMistakes(0);
    setCaseTries(0);
    setMessage(null);
    setTool(null);
    setAnswer("");
    setAmbiguous(false);
  }

  function finish() {
    setStage("done");
    if (!reported) {
      setReported(true);
      onSolved?.();
    }
  }

  function pickCase(kind: CaseName) {
    if (kind === puzzle.kind) {
      setStage("solve");
      setMessage(null);
      return;
    }
    const next = mistakes + 1;
    setMistakes(next);
    setCaseTries((n) => n + 1);
    const sides = puzzle.givens.filter((piece) => !isAngle(piece)).length;
    setMessage(
      caseTries === 0
        ? `Not ${kind}. You were given ${sides} side${sides === 1 ? "" : "s"} and ${3 - sides} angle${3 - sides === 1 ? "" : "s"}. Is the odd piece between the other two, or across from one of them?`
        : `Not ${kind}. ${caseReason(puzzle)}`,
    );
  }

  function pickTool(id: Tool) {
    const target = puzzle.order[step]!;
    const verdict = canUse(id, target, new Set(known), puzzle.truth);
    if (!verdict.ok) {
      setMistakes((n) => n + 1);
      setMessage(verdict.why);
      return;
    }
    setTool(id);
    setMessage(null);
    if (!compute) accept(target, `${TOOLS.find((item) => item.id === id)!.label}`);
  }

  function accept(target: Piece, how: string) {
    const nextKnown = [...known, target];
    setKnown(nextKnown);
    setTool(null);
    setAnswer("");
    if (step + 1 >= puzzle.order.length) finish();
    else setStep((n) => n + 1);
    setMessage(`${target} is in. ${how}`);
  }

  function checkValue() {
    if (!tool) return;
    const target = puzzle.order[step]!;
    const truth = puzzle.truth[target];
    const graded = gradeAnswer(answer, truth, { unit: isAngle(target) ? "deg" : "", rel: 0.012, abs: isAngle(target) ? 0.6 : 0.06 });
    if (graded.status === "correct") {
      accept(target, TOOLS.find((item) => item.id === tool)!.label);
      return;
    }
    setMistakes((n) => n + 1);
    setMessage(graded.status === "unreadable" ? graded.message : "Not within the tolerance. Check degree mode, and which piece is in the numerator.");
  }

  function reveal() {
    if (!tool) return;
    const target = puzzle.order[step]!;
    setMistakes((n) => n + 1);
    accept(target, "shown");
  }

  const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;

  return (
    <section className="tool">
      <header className="tool-head">
        <div>
          <p className="kicker">Oblique Triangle Builder</p>
          <h3>{ambiguous ? "Ambiguous SSA" : "Name the case, then the law"}</h3>
        </div>
        <div className="tool-actions">
          <button type="button" className="btn ghost" onClick={() => setAmbiguous((value) => !value)}>
            {ambiguous ? "Back to the five cases" : "Try the ambiguous case"}
          </button>
        </div>
      </header>
      {ambiguous ? (
        <AmbiguousSSA onSolved={onSolved} reported={reported} mark={() => setReported(true)} />
      ) : (
        <>
          <div className="tool-controls">
            <label>
              Practice
              <select
                value={mode}
                onChange={(event) => {
                  const next = event.target.value as CaseName | "any";
                  setMode(next);
                  fresh(next);
                }}
              >
                <option value="any">Any case</option>
                {CASES.map((kind) => (
                  <option key={kind} value={kind}>
                    {kind} only
                  </option>
                ))}
              </select>
            </label>
            <label className="check">
              <input type="checkbox" checked={compute} onChange={(event) => setCompute(event.target.checked)} />
              I'll compute the numbers
            </label>
          </div>
          <TriangleFigure values={puzzle.truth} known={new Set(known)} active={stage === "solve" ? puzzle.order[step] : undefined} />
          {stage === "case" ? (
            <div>
              <p>Solid labels are given. Which case are these three pieces?</p>
              <div className="choices">
                {CASES.map((kind) => (
                  <button key={kind} type="button" className="choice" onClick={() => pickCase(kind)}>
                    {kind}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
          {stage === "solve" ? (
            <div>
              <p>
                Find <strong>{puzzle.order[step]}</strong>. Which tool is legal with what you know so far?
              </p>
              <div className="choices">
                {TOOLS.map((item) => (
                  <button key={item.id} type="button" className={tool === item.id ? "choice on" : "choice"} onClick={() => pickTool(item.id)}>
                    {item.label}
                  </button>
                ))}
              </div>
              {tool && compute ? (
                <form
                  className="answer-row"
                  onSubmit={(event) => {
                    event.preventDefault();
                    checkValue();
                  }}
                >
                  <p>{setupText(tool, puzzle.order[step]!, new Set(known), puzzle.truth).formula}</p>
                  <label>
                    Value
                    <input value={answer} onChange={(event) => setAnswer(event.target.value)} />
                  </label>
                  <button type="submit" className="btn primary">
                    Check
                  </button>
                  <button type="button" className="btn danger-quiet" onClick={reveal}>
                    Show me this piece
                  </button>
                </form>
              ) : null}
            </div>
          ) : null}
          {stage === "done" ? (
            <p className="feedback good">
              Triangle built. {"★".repeat(stars)}
              {"☆".repeat(3 - stars)} with {mistakes} slip{mistakes === 1 ? "" : "s"}.
            </p>
          ) : null}
          {message ? <p className="feedback">{message}</p> : null}
          <button type="button" className="btn" onClick={() => fresh()}>
            New triangle
          </button>
          <details className="cheat">
            <summary>Cheat sheet</summary>
            <ul>
              <li>SSS, three sides: Law of Cosines.</li>
              <li>SAS, two sides and the angle between them: Law of Cosines.</li>
              <li>ASA or AAS: third angle from 180°, then Law of Sines.</li>
              <li>SSA: Law of Sines, and check whether a second triangle exists.</li>
            </ul>
            <p>If you already have a side and its opposite angle, sines can work. If you don't, reach for cosines. Sine can't tell an obtuse angle from its supplement.</p>
          </details>
        </>
      )}
    </section>
  );
}

function AmbiguousSSA({ onSolved, reported, mark }: { onSolved?: () => void; reported: boolean; mark: () => void }) {
  const [data, setData] = useState(() => makeAmbiguousSSA(makeRng(Date.now() % 100000)));
  const [h, setH] = useState("");
  const [count, setCount] = useState("");
  const [b1, setB1] = useState("");
  const [b2, setB2] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const result = data.result;

  function check(event: FormEvent) {
    event.preventDefault();
    const height = gradeAnswer(h, result.h, { unit: "", rel: 0.02, abs: 0.08 });
    if (height.status !== "correct") {
      setMessage(height.status === "wrong" ? "Height first. h = b sin A, the shortest distance from the opposite corner down to side b's line." : height.message);
      return;
    }
    if (Number(count) !== 2) {
      setMessage("This one is the ambiguous window: a is longer than the height and shorter than b, so both the acute angle and its supplement close a triangle.");
      return;
    }
    const acute = gradeAnswer(b1, result.B1, { unit: "deg" });
    const obtuse = gradeAnswer(b2, result.B2, { unit: "deg" });
    if (acute.status !== "correct" || obtuse.status !== "correct") {
      setMessage("Both B angles share a sine. One is the inverse-sine result. The other is 180° minus that.");
      return;
    }
    setDone(true);
    setMessage(`Both triangles work. C is about ${result.C1.toFixed(1)}° in the acute case and ${result.C2.toFixed(1)}° in the obtuse one. The original desktop puzzles stayed with the single-triangle SSA; this is the case it told you to watch for in class.`);
    if (!reported) {
      mark();
      onSolved?.();
    }
  }

  return (
    <form className="ambiguous" onSubmit={check}>
      <p>
        Angle A = {data.A}°, opposite side a = {data.a}, other side b = {data.b}. The angle is not between the two sides.
      </p>
      <label>
        Height h = b sin A
        <input value={h} onChange={(event) => setH(event.target.value)} />
      </label>
      <label>
        How many triangles? 0, 1, or 2
        <input value={count} onChange={(event) => setCount(event.target.value)} />
      </label>
      <label>
        Acute angle B, degrees
        <input value={b1} onChange={(event) => setB1(event.target.value)} />
      </label>
      <label>
        Obtuse angle B, degrees
        <input value={b2} onChange={(event) => setB2(event.target.value)} />
      </label>
      <button type="submit" className="btn primary" disabled={done}>
        Check the case
      </button>
      <button
        type="button"
        className="btn ghost"
        onClick={() => {
          setData(makeAmbiguousSSA(makeRng((Date.now() + 3) % 100000)));
          setH("");
          setCount("");
          setB1("");
          setB2("");
          setDone(false);
          setMessage(null);
        }}
      >
        New ambiguous triangle
      </button>
      {message ? <p className={done ? "feedback good" : "feedback"}>{message}</p> : null}
    </form>
  );
}

function TriangleFigure({ values, known, active }: { values: TriangleValues; known: Set<Piece>; active?: Piece }) {
  const A = (values.A * Math.PI) / 180;
  const raw = {
    A: [0, 0],
    B: [values.c, 0],
    C: [values.b * Math.cos(A), values.b * Math.sin(A)],
  };
  const xs = [raw.A[0], raw.B[0], raw.C[0]];
  const ys = [raw.A[1], raw.B[1], raw.C[1]];
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const scale = Math.min(460 / (maxX - minX || 1), 240 / (maxY - minY || 1));
  const map = (pt: number[]) => [80 + (pt[0]! - minX) * scale, 300 - (pt[1]! - minY) * scale];
  const P = { A: map(raw.A), B: map(raw.B), C: map(raw.C) };
  const sides: [Piece, "A" | "B" | "C", "A" | "B" | "C"][] = [
    ["c", "A", "B"],
    ["a", "B", "C"],
    ["b", "C", "A"],
  ];
  return (
    <svg className="triangle-svg" viewBox="0 0 640 340" role="img" aria-label="Triangle with given and missing pieces">
      <polygon points={`${P.A[0]},${P.A[1]} ${P.B[0]},${P.B[1]} ${P.C[0]},${P.C[1]}`} className="trace" fill="none" />
      {sides.map(([piece, p, q]) => {
        const knownPiece = known.has(piece);
        const mid = [(P[p][0]! + P[q][0]!) / 2, (P[p][1]! + P[q][1]!) / 2];
        return (
          <text key={piece} x={mid[0]} y={mid[1]} className={piece === active ? "art-label hot" : "art-label"}>
            {knownPiece ? `${piece} = ${values[piece].toFixed(1)}` : `${piece} = ?`}
          </text>
        );
      })}
      {(["A", "B", "C"] as const).map((piece) => (
        <text key={piece} x={P[piece][0]} y={P[piece][1]! + (piece === "C" ? -12 : 22)} textAnchor="middle" className="art-faint">
          {known.has(piece) ? `${piece} = ${values[piece].toFixed(1)}°` : `${piece} = ?`}
        </text>
      ))}
    </svg>
  );
}
