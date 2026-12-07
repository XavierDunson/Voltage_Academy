import { useEffect, useState, type ReactNode } from "react";
import { NavLink, Link, useParams } from "react-router-dom";
import { CHAPTERS, findLesson, isLessonOpen, lessonKey, lockHint, playableLessons } from "../course/catalog";
import { KIRCHHOFF_BOSS_BONUS, KIRCHHOFF_FOOTER } from "../course/chapters/kirchhoff";
import { COMPANION_LINE, emPreviewActive } from "../course/preview";
import type { ToolId } from "../course/types";
import { earnedBossBonus, levelFor, progressStore } from "../lib/progress";
import { useProgress } from "./progress-hook";
import { Art, Badge, Logo } from "./art";
import { KirchhoffBadge } from "./kirchhoff-art";
import { Rich, Tex } from "./math";
import { Practice } from "./Practice";
import { Workbench } from "./Workbench";
import { TriangleTool } from "./TriangleTool";
import { CircleTools } from "./CircleTools";
import { EmLab } from "./em-labs";
import { unitFor } from "./theme/units";

export function Layout({ children }: { children: ReactNode }) {
  const progress = useProgress();
  const level = levelFor(progress.xp);
  const [burst, setBurst] = useState<number | null>(null);
  const [seenLevel, setSeenLevel] = useState(level.level);
  useEffect(() => {
    if (level.level > seenLevel) setBurst(level.level);
    setSeenLevel(level.level);
  }, [level.level, seenLevel]);
  const span = Math.max(1, level.next - level.floor);
  return (
    <div className="app">
      <header className="topbar">
        <Link to="/" className="brand">
          <Logo />
          <span>Voltage Academy</span>
        </Link>
        <nav>
          <NavLink to="/path">Path</NavLink>
          <NavLink to="/bench">Bench</NavLink>
          <NavLink to="/progress">Progress</NavLink>
          <NavLink to="/about">About</NavLink>
        </nav>
        <div className="pills">
          <span className="pill" title={level.title}>
            L{level.level} {level.title}
          </span>
          <span className="pill xp">
            <i style={{ width: `${(level.into / span) * 100}%` }} />
            {progress.xp} XP
          </span>
          <span className="pill">{progress.streak > 0 ? `${progress.streak}-day streak` : "Streak starts today"}</span>
        </div>
      </header>
      <main>{children}</main>
      {burst ? (
        <div className="modal" role="dialog" aria-label="Level up">
          <div className="level-card">
            <Logo size={64} />
            <p className="kicker">Level {burst}</p>
            <h2>{levelFor(progress.xp).title}</h2>
            <p>The next chapter still has to be earned. This just means the last few steps stuck.</p>
            <button type="button" className="btn primary" onClick={() => setBurst(null)}>
              Back to the bench
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function Landing() {
  return (
    <div className="landing">
      <section className="hero">
        <div>
          <p className="kicker">A companion for intro EE and precalc</p>
          <h1>Learn the circuit by building the step before it.</h1>
          <p className="lede">
            Voltage Academy is practice for the course you're already in. Units, Ohm's law, power, series-parallel networks, and Kirchhoff's laws, with the math introduced at the moment the circuit needs it. College is still where you show up, argue, and get stuck with other people. This is where the homework starts to feel like yours.
          </p>
          <div className="hero-actions">
            <Link className="btn primary" to="/path">
              Open the path
            </Link>
            <Link className="btn" to="/about">
              How it sits next to class
            </Link>
          </div>
        </div>
        <Art name="ohm" />
      </section>
      <section className="points">
        <article>
          <h2>Every step is yours</h2>
          <p>Find the total resistance, then the current, then the piece the question actually asked. A wrong answer gets the likely mix-up, and you try again.</p>
        </article>
        <article>
          <h2>Hints cost, solutions don't pay</h2>
          <p>Three hints: how to think, which rule, then the setup. “Show me the solution” is labeled, and that problem is worth no XP.</p>
        </article>
        <article>
          <h2>The bench is the check</h2>
          <p>Place the battery, the resistors, the wires. Run. The voltages and currents are the same nodal analysis the later courses will ask you to write by hand.</p>
        </article>
      </section>
    </div>
  );
}

export function PathPage() {
  const progress = useProgress();
  return (
    <div className="page">
      <header className="page-head">
        <p className="kicker">The path</p>
        <h1>Chapters in the order a first circuits course usually meets them.</h1>
        <p>
          Chapters 1–6 are built, and so are the field chapters at the end of the path. You play a chapter in order: each lesson opens the next, and the boss opens the next chapter that has one. Outlines in between can be read now. The order is one list, so a program can restack it.
        </p>
      </header>
      {emPreviewActive() ? (
        <div className="callout">
          <h2>Preview is on</h2>
          <p>The electricity and magnetism chapters are unlocked in this browser. Everyone else still follows the bosses.</p>
        </div>
      ) : null}
      {!progress.introSeen ? (
        <div className="callout">
          <h2>How a lesson works</h2>
          <p>Read a short chunk, then do the steps. Hints are optional and pay less. The solution button is there when you're actually stuck, and it zeros that problem. Your streak counts a day you solve something. Nothing here leaves this browser.</p>
          <button type="button" className="btn" onClick={() => progressStore.seeIntro()}>
            Got it
          </button>
        </div>
      ) : null}
      <ol className="path">
        {CHAPTERS.map((chapter) => (
          <li key={chapter.id} className="chapter">
            <div className="chapter-head">
              <Art name={chapter.art} />
              <div>
                <p className="kicker">
                  Chapter {chapter.number} · {chapter.college}
                </p>
                <h2>{chapter.title}</h2>
                <p>{chapter.blurb}</p>
                {progress.badges.includes(chapter.id) ? (
                  <span className="badge-inline">
                    <Badge id={chapter.id} />
                    {chapter.badge ? <span>{chapter.badge}</span> : null}
                  </span>
                ) : null}
              </div>
            </div>
            <ol className="lessons">
              {chapter.lessons.map((lesson) => {
                const open = isLessonOpen(chapter, lesson, progress.lessons);
                const done = progress.lessons.includes(lessonKey(chapter.id, lesson.id));
                return (
                  <li key={lesson.id} className={done ? "done" : open ? "open" : "locked"}>
                    {open ? (
                      <Link to={`/learn/${chapter.id}/${lesson.id}`}>
                        <span className="dot" />
                        <span>
                          {lesson.title}
                          {lesson.boss ? " · boss" : ""}
                          {lesson.kind === "outline" ? " · outline" : ""}
                        </span>
                      </Link>
                    ) : (
                      <span>
                        <span className="dot" />
                        {lesson.title} · {lockHint(chapter, lesson, progress.lessons)}
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function LessonPage() {
  const { chapterId = "", lessonId = "" } = useParams();
  const found = findLesson(chapterId, lessonId);
  const progress = useProgress();
  const [problemsDone, setProblemsDone] = useState(false);
  const [benchDone, setBenchDone] = useState(false);
  const [toolDone, setToolDone] = useState(false);
  const lessonToken = `${chapterId}/${lessonId}`;
  const [trackedLesson, setTrackedLesson] = useState(lessonToken);
  if (trackedLesson !== lessonToken) {
    setTrackedLesson(lessonToken);
    setProblemsDone(false);
    setBenchDone(false);
    setToolDone(false);
  }
  if (!found) return <p className="page">That lesson isn't on the path.</p>;
  const { chapter, lesson } = found;
  const open = isLessonOpen(chapter, lesson, progress.lessons);
  if (!open) {
    return (
      <div className="page">
        <h1>{lesson.title}</h1>
        <p>This one opens when the previous boss is done. The path shows what is waiting.</p>
        <Link className="btn" to="/path">
          Back to the path
        </Link>
      </div>
    );
  }
  const stored = progress.lessons.includes(lessonKey(chapter.id, lesson.id));
  useEffect(() => {
    if (lesson.kind !== "play" || stored) return;
    const needsProblems = (lesson.problems?.length ?? 0) > 0;
    const needsBench = Boolean(lesson.bench);
    const needsTool = lesson.tool === "triangle";
    const ready = (!needsProblems || problemsDone) && (!needsBench || benchDone) && (!needsTool || toolDone);
    if (!ready) return;
    progressStore.completeLesson(lessonKey(chapter.id, lesson.id), lesson.boss ? chapter.id : undefined);
    if (lesson.boss && chapter.id === "kirchhoff") {
      progressStore.award(`${lessonKey(chapter.id, lesson.id)}:boss-bonus`, KIRCHHOFF_BOSS_BONUS);
    }
    if (lesson.boss && chapter.bossBonus && earnedBossBonus(progressStore.get(), lessonKey(chapter.id, lesson.id))) {
      progressStore.award(`${lessonKey(chapter.id, lesson.id)}:boss-bonus`, chapter.bossBonus);
    }
  }, [problemsDone, benchDone, toolDone, stored, chapter, lesson]);

  const keeper = chapter.id === "kirchhoff";
  const gated = Boolean(chapter.tutorGate);
  const themed = keeper || gated;
  const field = unitFor(chapter.id) === "I";
  return (
    <article className="lesson" data-chapter={chapter.id} data-unit={themed ? unitFor(chapter.id) : undefined}>
      <div className={themed ? "lesson-read" : undefined}>
      <p className="kicker">
        {themed ? (
          <>
            <span className="kicker__n">{String(chapter.number).padStart(2, "0")}</span>
            <Link to="/path">Path</Link>
            {lesson.minutes ? ` · ${lesson.minutes} min` : ""}
          </>
        ) : (
          <>
            <Link to="/path">Path</Link> · Chapter {chapter.number} · {lesson.minutes ? `${lesson.minutes} min` : "outline"}
          </>
        )}
      </p>
      <h1>{lesson.title}</h1>
      <p className="lede">{lesson.summary}</p>
      {keeper && lesson.id === "kcl" ? (
        <p className="k5-review">
          Already practiced, and not repeated here: <Link to="/learn/networks/series">series, one current</Link>
          {" · "}
          <Link to="/learn/networks/parallel">parallel, one voltage</Link>
          {" · "}
          <Link to="/learn/networks/combo">combinations</Link>
        </p>
      ) : null}
      </div>
      <div className="notebook" data-unit={field ? "I" : undefined}>
        {lesson.blocks?.map((block, index) => {
          if (block.type === "art" && block.art) return <Art key={index} name={block.art} />;
          if (block.type === "math" && block.tex) return <Tex key={index} tex={block.tex} display />;
          if (block.type === "callout")
            return (
              <aside key={index} className="callout">
                <h2>{block.title}</h2>
                <Rich text={block.text ?? ""} />
              </aside>
            );
          return <Rich key={index} text={block.text ?? ""} />;
        })}
        {lesson.kind === "outline" ? (
          <div>
            <h2>What this lesson will ask you to do</h2>
            <ul>
              {lesson.objectives?.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p>The steps aren't built yet. The place on the path is, so the map of the course is honest.</p>
          </div>
        ) : null}
        {lesson.viz ? <EmLab viz={lesson.viz} /> : null}
        {lesson.tool ? <ToolSlot tool={lesson.tool} onSolved={() => setToolDone(true)} /> : null}
        {lesson.problems ? (
          <Practice
            key={`practice-${lesson.id}`}
            lessonKey={lessonKey(chapter.id, lesson.id)}
            problems={lesson.problems}
            onClear={() => setProblemsDone(true)}
            gateSolution={keeper || field || gated}
            gateHints={field}
            accentCheck={keeper}
          />
        ) : null}
        {lesson.bench ? <Workbench key={`bench-${lesson.id}`} missionId={lesson.bench} onPass={() => setBenchDone(true)} /> : null}
        {stored && keeper && lesson.boss ? (
          <section className="k5-award" aria-label="Kirchhoff's Keeper">
            <KirchhoffBadge />
            <div>
              <p className="kicker">Badge · {progress.xp} XP</p>
              <h2>Kirchhoff's Keeper</h2>
              <p>The strip agrees with the probe. The boss bonus is on your XP, and the badge stays under Progress on this browser.</p>
            </div>
          </section>
        ) : null}
        {gated && lesson.boss && stored ? (
          <section className="badge-award" aria-label="Chapter badge">
            <Badge id={chapter.id} />
            <div>
              <p className="kicker">Chapter badge · {progress.xp} XP</p>
              <h2>{chapter.badge ?? chapter.title}</h2>
              <p>Saved with the progress on this browser. The boss bonus lands when at least one boss step was yours, without Show me.</p>
            </div>
          </section>
        ) : null}
        {field && lesson.boss && (stored || problemsDone) ? (
          <section className="badge-award" aria-label="Chapter badge">
            <Badge id={chapter.id} />
            <div>
              <p className="kicker">Chapter badge</p>
              <h2>{chapter.badge ?? chapter.title}</h2>
              <p>Saved with the progress on this browser. New numbers on the boss still pay XP. The badge stays.</p>
            </div>
          </section>
        ) : null}
        {stored ? <p className="feedback good">This lesson is on your record. New numbers are still worth XP.</p> : null}
      </div>
      {keeper ? <p className="k5-foot">{KIRCHHOFF_FOOTER}</p> : null}
      {gated && chapter.footer ? <p className="chapter-foot">{chapter.footer}</p> : null}
      {field ? <p className="companion-foot">{COMPANION_LINE}</p> : null}
    </article>
  );
}

function ToolSlot({ tool, onSolved }: { tool: ToolId; onSolved: () => void }) {
  if (tool === "triangle") return <TriangleTool onSolved={onSolved} />;
  if (tool === "rc-preview") return null;
  return <CircleTools mode={tool} onSolved={onSolved} />;
}

export function BenchPage() {
  return (
    <div className="page">
      <header className="page-head">
        <p className="kicker">Open bench</p>
        <h1>Wire it, then Run.</h1>
        <p>DC values come from modified nodal analysis. A capacitor is an open circuit at DC. Watch the curve runs a backward-Euler transient.</p>
      </header>
      <Workbench />
    </div>
  );
}

export function ProgressPage() {
  const progress = useProgress();
  const level = levelFor(progress.xp);
  const playable = playableLessons();
  const done = playable.filter(({ chapter, lesson }) => progress.lessons.includes(lessonKey(chapter.id, lesson.id))).length;
  return (
    <div className="page">
      <header className="page-head">
        <p className="kicker">Your record, on this browser</p>
        <h1>
          Level {level.level}, {level.title}
        </h1>
        <p>
          {done} of {playable.length} playable lessons cleared. Streak {progress.streak}, best {progress.bestStreak}. Hints used {progress.hints}. Solutions opened {progress.reveals}.
        </p>
      </header>
      <div className="badge-row">
        {CHAPTERS.filter((chapter) => progress.badges.includes(chapter.id)).map((chapter) => (
          <figure key={chapter.id}>
            <Badge id={chapter.id} />
            <figcaption>{chapter.badge ?? (chapter.id === "kirchhoff" ? "Kirchhoff's Keeper" : chapter.title)}</figcaption>
          </figure>
        ))}
        {progress.badges.length === 0 ? <p>Boss badges show up here after a chapter is cleared without skipping the boss.</p> : null}
      </div>
      <button
        type="button"
        className="btn danger-quiet"
        onClick={() => {
          if (confirm("Erase XP, streaks, and lesson records on this browser?")) progressStore.reset();
        }}
      >
        Reset this browser's progress
      </button>
    </div>
  );
}

export function PreviewGate() {
  useEffect(() => {
    try {
      window.localStorage.setItem("voltage-academy-preview", "em");
    } catch {
      /* private mode */
    }
  }, []);
  return (
    <div className="page">
      <header className="page-head">
        <p className="kicker">Preview</p>
        <h1>The field chapters are unlocked on this browser.</h1>
        <p>Lessons still remember what you've finished. This switch only skips the earlier bosses so the electricity and magnetism path can be walked on its own. It isn't linked from the menu.</p>
      </header>
      <Link className="btn primary" to="/path">
        Open the path
      </Link>
    </div>
  );
}

export function AboutPage() {
  return (
    <div className="page about">
      <header className="page-head">
        <p className="kicker">Beside the course, not instead of it</p>
        <h1>Voltage Academy is a place to practice what class is already teaching.</h1>
        <p>
          The point of college isn't only the content. It's the room, the lab partner, the office hour you were nervous to attend, the semester that makes you someone who can stay with a hard thing. Use this to walk in better prepared. Don't use it as a reason to stay away.
        </p>
      </header>
      <table className="map">
        <thead>
          <tr>
            <th>Chapter</th>
            <th>Typical course</th>
            <th>Topics you can line up with a syllabus</th>
          </tr>
        </thead>
        <tbody>
          {CHAPTERS.map((chapter) => (
            <tr key={chapter.id}>
              <td>
                {chapter.number}. {chapter.title}
              </td>
              <td>{chapter.college}</td>
              <td>{chapter.topics.join(", ")}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>Chapter order is the array in <code>src/course/catalog.ts</code>. A later pass can restack it for a specific program without renaming lessons or wiping saved progress.</p>
    </div>
  );
}
