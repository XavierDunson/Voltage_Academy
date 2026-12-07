import { useEffect, useRef, useState, type ReactNode } from "react";
import { NavLink, Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { CHAPTERS, findLesson, isLessonOpen, lessonKey, lockHint, playableLessons } from "../course/catalog";
import { COMPANION_LINE, emPreviewActive } from "../course/preview";
import type { Chapter, Lesson, ToolId } from "../course/types";
import { bossBonusFor, levelFor, progressStore } from "../lib/progress";
import { bossBonusEligible, levelFor, progressStore } from "../lib/progress";
import { useProgress } from "./progress-hook";
import { Art, Badge, HeroBench, Logo } from "./art";
import { Rich, Tex } from "./math";
import { Practice } from "./Practice";
import { Workbench } from "./Workbench";
import { TriangleTool } from "./TriangleTool";
import { CircleTools } from "./CircleTools";
import { FsmLab } from "./FsmLab";
import { HdlSandbox } from "./HdlSandbox";
import { EmLab } from "./em-labs";
import { presentationFor, UNIT_META, unitFor, type UnitId } from "./theme/units";
import {
  Button,
  Card,
  Chip,
  Dialog,
  Dot,
  Feats,
  Icon,
  Kicker,
  Level,
  Meter,
  Rail,
  RailCard,
  SectionHead,
  Steps,
  Tiles,
  UnitTheme,
} from "./kit";

export function Layout({ children }: { children: ReactNode }) {
  const progress = useProgress();
  const level = levelFor(progress.xp);
  const { pathname } = useLocation();
  const home = pathname === "/";
  const sentinel = useRef<HTMLDivElement>(null);
  const [heroVisible, setHeroVisible] = useState(true);
  const [burst, setBurst] = useState<number | null>(null);
  const [seenLevel, setSeenLevel] = useState(level.level);
  useEffect(() => {
    if (level.level > seenLevel) setBurst(level.level);
    setSeenLevel(level.level);
  }, [level.level, seenLevel]);
  useEffect(() => {
    if (!home) return;
    const node = sentinel.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setHeroVisible(entry?.isIntersecting ?? false));
    observer.observe(node);
    return () => observer.disconnect();
  }, [home]);
  const span = Math.max(1, level.next - level.floor);
  const toNext = Math.max(0, level.next - progress.xp);
  return (
    <div className="app">
      <a className="skip" href="#content">
        Skip to content
      </a>
      <header className={home && heroVisible ? "top is-clear" : "top"}>
        <div className="top__row">
          <Link to="/" className="brand">
            <Logo size={22} />
            <span className="brand__name">Voltage Academy</span>
          </Link>
          <nav className="nav" aria-label="Primary">
            <NavLink to="/path">
              <span className="nav__full">Path</span>
              <span className="nav__short">Path</span>
            </NavLink>
            <NavLink to="/bench">
              <span className="nav__full">Bench</span>
              <span className="nav__short">Bench</span>
            </NavLink>
            <NavLink to="/progress">
              <span className="nav__full">Progress</span>
              <span className="nav__short">Me</span>
            </NavLink>
            <NavLink to="/about">
              <span className="nav__full">About</span>
              <span className="nav__short">About</span>
            </NavLink>
          </nav>
          <div className="status">
            <span className="status__level" title={`Level ${level.level}, ${level.title}`}>
              L{level.level}
            </span>
            <span className="status__detail meta">{level.title}</span>
            <span title={`${progress.xp} XP, ${toNext} to level ${level.level + 1}`}>
              <Meter value={level.into} max={span} label={`${progress.xp} XP`} />
            </span>
            <span className="status__streak" title={progress.streak > 0 ? `${progress.streak}-day streak` : "Streak starts today"}>
              <Icon name="flame" />
              {progress.streak}
            </span>
          </div>
        </div>
      </header>
      <main id="content">
        {home ? <div ref={sentinel} className="hero-sentinel" aria-hidden="true" /> : null}
        {children}
      </main>
      <footer className="site-footer">
        <div className="site-footer__grid wrap--wide">
          <div>
            <strong>Voltage Academy</strong>
            <p className="meta">Practice beside your college course, not instead of it.</p>
          </div>
          <nav aria-label="Footer">
            <Link to="/path">Path</Link>
            <Link to="/bench">Bench</Link>
            <Link to="/progress">Progress</Link>
            <Link to="/about">About</Link>
          </nav>
          <div>
            <a href="#content">Back to top</a>
            <p className="mono meta">Original art · MIT</p>
          </div>
        </div>
      </footer>
      <Dialog open={burst !== null} title={`Level ${burst ?? level.level}`} onClose={() => setBurst(null)}>
        <p className="stat">{burst}</p>
        <p>{levelFor(progress.xp).title}</p>
        <p>The next chapter still has to be earned. This just means the last few steps stuck.</p>
        <Button variant="accent" onClick={() => setBurst(null)}>
          Back to the bench
        </Button>
      </Dialog>
    </div>
  );
}

export function Landing() {
  const progress = useProgress();
  const next = continueTarget(progress.lessons);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = CHAPTERS.find((chapter) => chapter.id === selectedId) ?? null;
  const currentId = selected?.id ?? next?.chapter.id;
  const total = String(CHAPTERS.length).padStart(2, "0");
  return (
    <div className="landing">
      <section className="home-stage" aria-label="Start">
        <div className="home-stage__grid" />
        <div className="home-stage__scrim" />
        <div className="home-stage__art">
          <HeroBench />
        </div>
        <div className="home-card frost" data-unit={unitFor(selected?.id ?? next?.chapter.id ?? "units")}>
          <div className="head-swap" key={selected?.id ?? "home"}>
            {selected ? (
              <>
                <div className="home-card__meta">
                  <Kicker n={String(selected.number).padStart(2, "0")}>{UNIT_META[unitFor(selected.id)].name}</Kicker>
                  <span className="mono">
                    Ch {String(selected.number).padStart(2, "0")} / {total}
                  </span>
                </div>
                <h1>{selected.title}</h1>
                <p>{selected.blurb}</p>
                <p className="meta">{selected.lessons.length} lessons</p>
                <div className="hero-actions">
                  <Button variant="accent" to={`/path#chapter-${selected.id}`}>
                    Open chapter
                  </Button>
                </div>
              </>
            ) : (
              <>
                <div className="home-card__meta">
                  <Kicker n={String(next?.chapter.number ?? 1).padStart(2, "0")}>{next ? `Unit ${UNIT_META[unitFor(next.chapter.id)].letter} · ${UNIT_META[unitFor(next.chapter.id)].name}` : "Unit A · Math foundations"}</Kicker>
                  <span className="mono">Ch {String(next?.chapter.number ?? 1).padStart(2, "0")} / {total}</span>
                </div>
                <h1>Learn the circuit by building the step before it.</h1>
                <p className="lede">
                  Voltage Academy is practice for the course you're already in. Units, Ohm's law, power, series-parallel networks, and Kirchhoff's laws, with the math introduced at the moment the circuit needs it. College is still where you show up, argue, and get stuck with other people. This is where the homework starts to feel like yours.
                </p>
                <div className="hero-actions">
                  <Button variant="accent" to={next ? `/learn/${next.chapter.id}/${next.lesson.id}` : "/path"}>
                    {next && progress.xp > 0 ? `Continue: ${next.lesson.title}` : "Start chapter 1"}
                  </Button>
                  <Level bars={2} label="Beginner" />
                </div>
                <p className="home-card__intro">Practice beside your college course, not instead of it.</p>
              </>
            )}
          </div>
        </div>
        <div className="dock">
          <div className="toolbar">
            <Button variant="ghost" size="sm" to="/path" icon="path">Path</Button>
            <Button variant="ghost" size="sm" to="/bench" icon="bench">Bench</Button>
            <Button variant="ghost" size="sm" to="/learn/ac/unit-circle" icon="target">Tools</Button>
            <Button variant="ghost" size="sm" to="/progress" icon="star">Progress</Button>
            <Button variant="accent" size="sm" to={next ? `/learn/${next.chapter.id}/${next.lesson.id}` : "/path"}>Continue</Button>
          </div>
          <Rail label="Chapters">
            {CHAPTERS.map((chapter) => {
              const locked = chapterLocked(chapter, progress.lessons);
              return (
                <RailCard
                  key={chapter.id}
                  title={`${String(chapter.number).padStart(2, "0")} ${chapter.title}`}
                  current={chapter.id === currentId}
                  locked={locked}
                  onSelect={() => setSelectedId(chapter.id)}
                >
                  <Art name={chapter.art} />
                </RailCard>
              );
            })}
          </Rail>
        </div>
      </section>
      <section className="band">
        <div className="wrap">
          <SectionHead n="01" kicker="How it works" title="Short readings, then the step is yours." />
          <Feats
            items={[
              { icon: "lesson", title: "Every step is yours", text: "Find the total resistance, then the current, then the piece the question actually asked. A wrong answer gets the likely mix-up, and you try again." },
              { icon: "hint", title: "Hints cost, solutions don't pay", text: "Three hints: how to think, which rule, then the setup. “Show me the solution” is labeled, and that problem is worth no XP." },
              { icon: "bench", title: "The bench is the check", text: "Place the battery, the resistors, the wires. Run. The voltages and currents are the same nodal analysis the later courses will ask you to write by hand." },
            ]}
          />
        </div>
      </section>
      <section className="band">
        <div className="wrap">
          <SectionHead n="02" kicker="The path" title="The first six chapters." lead="The rest of the map is on the path, in the order a first circuits course usually meets them." />
          <div className="card-grid">
            {CHAPTERS.slice(0, 6).map((chapter) => (
              <Card key={chapter.id} kicker={<Kicker n={String(chapter.number).padStart(2, "0")}>{chapter.lessons.length} lessons</Kicker>} title={chapter.title} cta={<Button variant="ghost" size="sm" to={`/path#chapter-${chapter.id}`}>Open chapter</Button>}>
                <p>{chapter.blurb}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>
      <section className="band">
        <div className="wrap wrap--read">
          <SectionHead n="03" kicker="Beside your course" title="This sits next to class." lead="Practice beside your college course, not instead of it. The room, the lab partner, and the office hour are still the point." />
          <Button variant="ghost" to="/about">How it sits next to class</Button>
        </div>
      </section>
    </div>
  );
}

export function PathPage() {
  const progress = useProgress();
  const bands = unitBands();
  return (
    <div className="page">
      <SectionHead
        n="01"
        kicker="The path"
        titleAs="h1"
        title="Chapters in the order a first circuits course usually meets them."
        lead="Chapters 1–5 are built, and so are the field chapters at the end of the path. You play a chapter in order: each lesson opens the next, and the boss opens the next chapter that has one. Outlines in between can be read now. The order is one list, so a program can restack it."
      />
      {emPreviewActive() ? (
        <Card title="Preview is on">
          <p>The electricity and magnetism chapters are unlocked in this browser. Everyone else still follows the bosses.</p>
        </Card>
      ) : null}
      {!progress.introSeen ? (
        <Card accent title="How a lesson works">
          <Steps
            items={[
              { lead: "Read", text: "A short chunk, then the step." },
              { lead: "Try the step", text: "A wrong answer names the likely mix-up, and you try again." },
              { lead: "Hints if you need them", text: "Three hints, revealed one at a time. Each one pays less." },
              { lead: "Boss opens the next chapter", text: "The solution button is labeled, and it zeros that problem." },
            ]}
          />
          <p>Your streak counts each day you solve a problem.</p>
          <Button variant="ghost" onClick={() => progressStore.seeIntro()}>Got it</Button>
        </Card>
      ) : null}
      {bands.map((band) => {
        const meta = UNIT_META[band.unit];
        const playable = band.chapters.flatMap((chapter) => chapter.lessons.filter((lesson) => lesson.kind === "play"));
        const cleared = playable.filter((lesson) => {
          const chapter = band.chapters.find((item) => item.lessons.includes(lesson));
          return chapter ? progress.lessons.includes(lessonKey(chapter.id, lesson.id)) : false;
        }).length;
        return (
          <UnitTheme key={band.unit + band.chapters[0]?.id} unit={band.unit}>
            <div className="band__head">
              <h2>
                <Chip n={meta.letter} /> {meta.name}
              </h2>
              <div className="unit-meter">
                <Meter value={cleared} max={Math.max(1, playable.length)} label={`${cleared} of ${playable.length}`} />
              </div>
            </div>
            {band.chapters.map((chapter) => (
              <article key={chapter.id} id={`chapter-${chapter.id}`} className="block">
                <div className="block__side">
                  <p className="mono">{String(chapter.number).padStart(2, "0")}</p>
                  <div className="thumb">
                    <Art name={chapter.art} />
                  </div>
                  <p className="meta">
                    <Dot state={chapterState(chapter, progress.lessons)} /> {chapterStateLabel(chapter, progress.lessons)}
                  </p>
                </div>
                <div className="block__main">
                  <Kicker>
                    {chapter.lessons.length} lessons
                    {chapter.lessons.some((lesson) => lesson.minutes) ? ` · ${chapter.lessons.reduce((sum, lesson) => sum + lesson.minutes, 0)} min` : ""}
                  </Kicker>
                  <h3>{chapter.title}</h3>
                  <p>{chapter.blurb}</p>
                  <p className="meta">{chapter.college}</p>
                  {progress.badges.includes(chapter.id) ? (
                    <span className="badge-inline">
                      <Badge id={chapter.id} earned />
                      {chapter.badge ? <span>{chapter.badge}</span> : null}
                    </span>
                  ) : null}
                  <div>
                    {chapter.lessons.map((lesson, index) => {
                      const open = isLessonOpen(chapter, lesson, progress.lessons);
                      const done = progress.lessons.includes(lessonKey(chapter.id, lesson.id));
                      const tags = lessonTags(lesson);
                      const row = (
                        <>
                          <Chip n={done ? <Icon name="check" /> : String(index + 1)} done={done} active={open && !done} locked={!open} />
                          <span>
                            {lesson.title}
                            {tags.map((tag) => (
                              <span key={tag} className="tag"> {tag}</span>
                            ))}
                            {!open ? <span className="meta"> {lockHint(chapter, lesson, progress.lessons)}</span> : null}
                          </span>
                          {open ? <Icon name="arrow-right" /> : <Icon name="lock" />}
                        </>
                      );
                      const className = `lesson-row${done ? " is-done" : ""}${!open ? " is-locked" : ""}${lesson.boss ? " is-boss" : ""}`;
                      return open ? (
                        <Link key={lesson.id} className={className} to={`/learn/${chapter.id}/${lesson.id}`}>
                          {row}
                        </Link>
                      ) : (
                        <div key={lesson.id} className={className}>
                          {row}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </article>
            ))}
          </UnitTheme>
        );
      })}
    </div>
  );
}

export function LessonPage() {
  const { chapterId = "", lessonId = "" } = useParams();
  return <LessonView key={`${chapterId}/${lessonId}`} chapterId={chapterId} lessonId={lessonId} />;
}

export function LessonView({ chapterId, lessonId }: { chapterId: string; lessonId: string }) {
  const found = findLesson(chapterId, lessonId);
  const progress = useProgress();
  const [problemsDone, setProblemsDone] = useState(false);
  const [earnedBossStep, setEarnedBossStep] = useState(false);
  const [earnedBossSteps, setEarnedBossSteps] = useState(0);
  const [benchDone, setBenchDone] = useState(false);
  const [toolDone, setToolDone] = useState(false);
  const [badgeOpen, setBadgeOpen] = useState(false);
  const [practiceEpoch, setPracticeEpoch] = useState(0);
  const navigate = useNavigate();
  const chapter = found?.chapter;
  const lesson = found?.lesson;
  const open = Boolean(chapter && lesson && isLessonOpen(chapter, lesson, progress.lessons));
  const stored = Boolean(chapter && lesson && progress.lessons.includes(lessonKey(chapter.id, lesson.id)));
  const presentation = chapter ? presentationFor(chapter.id) : undefined;

  useEffect(() => {
    if (!chapter || !lesson || !open) return;
    if (lesson.kind !== "play" || stored) return;
    const needsProblems = (lesson.problems?.length ?? 0) > 0;
    const needsBench = Boolean(lesson.bench);
    const needsTool = lesson.tool === "triangle";
    const ready = (!needsProblems || problemsDone) && (!needsBench || benchDone) && (!needsTool || toolDone);
    if (!ready) return;
    progressStore.completeLesson(lessonKey(chapter.id, lesson.id), lesson.boss ? chapter.id : undefined);
    if (lesson.boss && presentation?.bossBonus) {
      const bonus = bossBonusFor(presentation.bossBonus, !needsProblems || earnedBossStep);
      if (bonus > 0) {
        progressStore.award(`${lessonKey(chapter.id, lesson.id)}:boss-bonus`, bonus);
      }
    }
    if (lesson.boss) setBadgeOpen(true);
  }, [problemsDone, earnedBossStep, benchDone, toolDone, stored, open, chapter, lesson, presentation]);
    if (lesson.boss && presentation?.bossBonus && (!needsProblems || bossBonusEligible(earnedBossSteps))) {
      progressStore.award(`${lessonKey(chapter.id, lesson.id)}:boss-bonus`, presentation.bossBonus);
    const key = lessonKey(chapter.id, lesson.id);
    progressStore.completeLesson(key, lesson.boss ? chapter.id : undefined);
    if (lesson.boss && presentation?.bossBonus && bossBonusEligible(progressStore.get(), key)) {
      progressStore.award(`${key}:boss-bonus`, presentation.bossBonus);
    }
    if (lesson.boss) setBadgeOpen(true);
  }, [problemsDone, earnedBossSteps, benchDone, toolDone, stored, open, chapter, lesson, presentation]);

  if (!chapter || !lesson) return <p className="page">That lesson isn't on the path.</p>;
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

  const index = chapter.lessons.findIndex((item) => item.id === lesson.id);
  const aside = presentation?.asides?.[lesson.id];
  const field = unitFor(chapter.id) === "I";
  const badgeTitle = chapter.badge ?? presentation?.badgeTitle ?? `Chapter ${chapter.number} badge`;
  const following = nextOpen(chapter.id, lesson.id, progress.lessons);
  const nextChapter = CHAPTERS[CHAPTERS.findIndex((item) => item.id === chapter.id) + 1];
  const bars: 1 | 2 | 3 = lesson.boss ? 3 : lesson.kind === "outline" ? 1 : 2;

  return (
    <UnitTheme chapterId={chapter.id}>
      <article className="lesson" data-chapter={chapter.id} data-unit={unitFor(chapter.id)}>
        <Rail label="Lessons in this chapter" className="lesson-rail">
          {chapter.lessons.map((item, index) => {
            const itemOpen = isLessonOpen(chapter, item, progress.lessons);
            const itemDone = progress.lessons.includes(lessonKey(chapter.id, item.id));
            return (
              <RailCard
                key={item.id}
                title={item.title}
                current={item.id === lesson.id}
                locked={!itemOpen}
                onSelect={() => {
                  if (itemOpen) navigate(`/learn/${chapter.id}/${item.id}`);
                }}
              >
                <Chip n={index + 1} done={itemDone} locked={!itemOpen} active={item.id === lesson.id} />
              </RailCard>
            );
          })}
        </Rail>
        <div className="lesson-read wrap--read">
          <div className="lesson-top">
            <Kicker n={String(chapter.number).padStart(2, "0")}>
              <Link to="/path">Path</Link>
              {` / Ch ${String(chapter.number).padStart(2, "0")} ${chapter.title} / ${index + 1} of ${chapter.lessons.length}`}
            </Kicker>
            <span className="meta">
              {lesson.minutes ? `${lesson.minutes} min` : "outline"} <Level bars={bars} label={lesson.boss ? "Boss" : "Lesson"} />
            </span>
          </div>
          <h1>{lesson.title}</h1>
          <p className="lede">{lesson.summary}</p>
          {aside ? (
            <p className="k5-review">
              {aside.lead}{" "}
              {aside.links.map((link, linkIndex) => (
                <span key={link.to}>
                  {linkIndex > 0 ? " · " : null}
                  <Link to={link.to}>{link.label}</Link>
                </span>
              ))}
            </p>
          ) : null}
        </div>
        <div className="notebook">
          {lesson.blocks?.map((block, blockIndex) => {
            if (block.type === "art" && block.art) return <Art key={blockIndex} name={block.art} />;
            if (block.type === "math" && block.tex) return <Tex key={blockIndex} tex={block.tex} display />;
            if (block.type === "callout") {
              return (
                <aside key={blockIndex} className="callout">
                  <h2>{block.title}</h2>
                  <Rich text={block.text ?? ""} />
                </aside>
              );
            }
            return <Rich key={blockIndex} text={block.text ?? ""} />;
          })}
          {lesson.kind === "outline" ? (
            <Card title="What this lesson will ask you to do">
              <Steps items={(lesson.objectives ?? []).map((item) => ({ lead: item }))} />
              <p className="meta">The steps aren't built yet. The place on the path is, so the map of the course is honest.</p>
              <Level bars={1} label="Being built" />
            </Card>
          ) : null}
          {lesson.viz ? <EmLab viz={lesson.viz} /> : null}
          {lesson.tool ? <ToolSlot tool={lesson.tool} onSolved={() => setToolDone(true)} /> : null}
          {lesson.problems ? (
            <Practice
              key={practiceEpoch}
              lessonKey={lessonKey(chapter.id, lesson.id)}
              problems={lesson.problems}
              onClear={(earned = true) => {
                setEarnedBossStep(earned);
              onClear={(summary) => {
                setEarnedBossSteps(summary?.earnedSteps ?? 1);
                setProblemsDone(true);
              }}
              gateSolution={(presentation?.gateSolution ?? false) || field}
              gateHints={field}
              accentCheck
            />
          ) : null}
          {lesson.bench ? <Workbench missionId={lesson.bench} onPass={() => setBenchDone(true)} /> : null}
          {stored && lesson.boss ? (
            <Card accent className="k5-award" title={badgeTitle}>
              <Badge id={chapter.id} earned />
              <p>{presentation?.bossNote ?? "Badge unlocked. New numbers on the boss still earn XP."}</p>
            </Card>
          ) : null}
          {stored ? (
            <Card accent title="Lesson cleared">
              <p className="mono">{progress.xp} XP</p>
              <div className="hero-actions">
                {following ? (
                  <Button variant="accent" to={`/learn/${following.chapter.id}/${following.lesson.id}`}>
                    Next lesson
                  </Button>
                ) : null}
                <Button variant="ghost" onClick={() => setPracticeEpoch((value) => value + 1)}>
                  New numbers
                </Button>
              </div>
            </Card>
          ) : null}
        </div>
        {presentation?.footer || field ? <p className="k5-foot wrap--read">{presentation?.footer ?? COMPANION_LINE}</p> : null}
        <Dialog open={badgeOpen} title={badgeTitle} onClose={() => setBadgeOpen(false)}>
          <Badge id={chapter.id} earned />
          <p>Next chapter is open.</p>
          {nextChapter ? (
            <Button variant="accent" to={`/learn/${nextChapter.id}/${nextChapter.lessons[0]?.id ?? ""}`} onClick={() => setBadgeOpen(false)}>
              Go to Chapter {nextChapter.number}
            </Button>
          ) : null}
          <Button variant="ghost" to="/path" onClick={() => setBadgeOpen(false)}>
            Back to the path
          </Button>
        </Dialog>
      </article>
    </UnitTheme>
  );
}

function ToolSlot({ tool, onSolved }: { tool: ToolId; onSolved: () => void }) {
  if (tool === "triangle") return <TriangleTool onSolved={onSolved} />;
  if (tool === "hdl") return <HdlSandbox onSolved={onSolved} />;
  if (tool === "rc-preview") return null;
  return <CircleTools mode={tool} onSolved={onSolved} />;
}

export function BenchPage() {
  return (
    <div className="page">
      <div className="band__head">
        <SectionHead n="01" kicker="Workbench" titleAs="h1" title="Wire it, then Run." lead="DC values come from modified nodal analysis. A capacitor is an open circuit at DC. Watch the curve runs a backward-Euler transient." />
        <Feats
          items={[
            { icon: "flag", title: "Missions", text: "A lesson can hand the bench a goal. Run is the check." },
            { icon: "wire", title: "Real wiring", text: "Click a pin, then the pin it should meet. The solver reads the loop you built." },
            { icon: "meter", title: "Watch the curve", text: "A capacitor charges on a backward-Euler transient when you ask for the curve." },
          ]}
        />
      </div>
      <Workbench />
    </div>
  );
}

export function ProgressPage() {
  const progress = useProgress();
  const level = levelFor(progress.xp);
  const playable = playableLessons();
  const done = playable.filter(({ chapter, lesson }) => progress.lessons.includes(lessonKey(chapter.id, lesson.id))).length;
  const span = Math.max(1, level.next - level.floor);
  const groups = unitGroups();
  return (
    <div className="page">
      <SectionHead n="01" kicker="Your record" titleAs="h1" title={`Level ${level.level}, ${level.title}`} />
      <Tiles
        items={[
          { label: "Level", value: String(level.level) },
          { label: "XP", value: <Meter value={level.into} max={span} label={String(progress.xp)} /> },
          { label: "Lessons cleared", value: `${done} / ${playable.length}` },
          { label: "Streak", value: `${progress.streak} / ${progress.bestStreak}` },
          { label: "Hints used", value: String(progress.hints) },
          { label: "Solutions opened", value: String(progress.reveals) },
        ]}
      />
      <h2>Badges</h2>
      <div className="badge-row">
        {CHAPTERS.map((chapter) => {
          const earned = progress.badges.includes(chapter.id);
          const presentation = presentationFor(chapter.id);
          return (
            <figure key={chapter.id}>
              <Badge id={chapter.id} earned={earned} />
              <figcaption>{chapter.badge ?? presentation?.badgeTitle ?? chapter.title}</figcaption>
              {earned ? null : <p className="meta">Beat the Ch {chapter.number} boss</p>}
            </figure>
          );
        })}
      </div>
      <h2>By unit</h2>
      {groups.map((band) => {
        const cleared = band.chapters.filter((chapter) => {
          const playableInChapter = chapter.lessons.filter((lesson) => lesson.kind === "play");
          return playableInChapter.length > 0 && playableInChapter.every((lesson) => progress.lessons.includes(lessonKey(chapter.id, lesson.id)));
        }).length;
        return (
          <UnitTheme key={band.unit} unit={band.unit}>
            <p>
              {UNIT_META[band.unit].letter} {UNIT_META[band.unit].name}
            </p>
            <Meter value={cleared} max={band.chapters.length} label={`${cleared} of ${band.chapters.length} chapters`} />
          </UnitTheme>
        );
      })}
      <Button
        variant="quiet"
        className="btn danger-quiet"
        onClick={() => {
          if (confirm("Erase all XP, streaks, and completed lessons?")) progressStore.reset();
        }}
      >
        Reset progress
      </Button>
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
      <SectionHead
        n="01"
        kicker="Preview"
        titleAs="h1"
        title="The field chapters are unlocked on this browser."
        lead="Lessons still remember what you've finished. This switch only skips the earlier bosses so the electricity and magnetism path can be walked on its own. It isn't linked from the menu."
      />
      <Button variant="accent" to="/path">
        Open the path
      </Button>
    </div>
  );
}

export function AboutPage() {
  return (
    <div className="page about">
      <SectionHead
        n="01"
        kicker="Beside the course, not instead of it"
        titleAs="h1"
        title="Voltage Academy is a place to practice what class is already teaching."
      />
      <p className="lede">
        The point of college isn't only the content. It's the room, the lab partner, the office hour you were nervous to attend, the semester that makes you someone who can stay with a hard thing. Use this to walk in better prepared. Don't use it as a reason to stay away.
      </p>
      <div className="map-scroll" role="region" aria-label="Chapters and typical courses" tabIndex={0}>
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
                  <Link to={`/path#chapter-${chapter.id}`}>
                    {chapter.number}. {chapter.title}
                  </Link>
                </td>
                <td>{chapter.college}</td>
                <td>{chapter.topics.join(", ")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>Chapter order is the array in <code>src/course/catalog.ts</code>. A later pass can restack it for a specific program without renaming lessons or wiping saved progress.</p>
    </div>
  );
}

function continueTarget(done: string[]) {
  for (const chapter of CHAPTERS) {
    for (const lesson of chapter.lessons) {
      if (lesson.kind !== "play") continue;
      if (!isLessonOpen(chapter, lesson, done)) continue;
      if (!done.includes(lessonKey(chapter.id, lesson.id))) return { chapter, lesson };
    }
  }
  const chapter = CHAPTERS[0];
  const lesson = chapter?.lessons[0];
  return chapter && lesson ? { chapter, lesson } : null;
}

function nextOpen(chapterId: string, lessonId: string, done: string[]) {
  const flat = CHAPTERS.flatMap((chapter) => chapter.lessons.map((lesson) => ({ chapter, lesson })));
  const index = flat.findIndex((item) => item.chapter.id === chapterId && item.lesson.id === lessonId);
  for (let cursor = index + 1; cursor < flat.length; cursor += 1) {
    const item = flat[cursor];
    if (item && isLessonOpen(item.chapter, item.lesson, done)) return item;
  }
  return null;
}

function unitBands() {
  const bands: { unit: UnitId; chapters: Chapter[] }[] = [];
  for (const chapter of CHAPTERS) {
    const unit = unitFor(chapter.id);
    const last = bands[bands.length - 1];
    if (last && last.unit === unit) last.chapters.push(chapter);
    else bands.push({ unit, chapters: [chapter] });
  }
  return bands;
}

function unitGroups() {
  const groups = new Map<UnitId, Chapter[]>();
  for (const chapter of CHAPTERS) {
    const unit = unitFor(chapter.id);
    const list = groups.get(unit);
    if (list) list.push(chapter);
    else groups.set(unit, [chapter]);
  }
  return [...groups.entries()].map(([unit, chapters]) => ({ unit, chapters }));
}

function chapterLocked(chapter: Chapter, done: string[]) {
  const first = chapter.lessons.find((lesson) => lesson.kind === "play") ?? chapter.lessons[0];
  if (!first) return false;
  return !isLessonOpen(chapter, first, done);
}

function chapterState(chapter: Chapter, done: string[]): "done" | "open" | "locked" {
  const playable = chapter.lessons.filter((lesson) => lesson.kind === "play");
  if (playable.length && playable.every((lesson) => done.includes(lessonKey(chapter.id, lesson.id)))) return "done";
  if (chapterLocked(chapter, done)) return "locked";
  return "open";
}

function chapterStateLabel(chapter: Chapter, done: string[]) {
  const state = chapterState(chapter, done);
  if (state === "done") return "Cleared";
  if (state === "locked") {
    const first = chapter.lessons.find((lesson) => lesson.kind === "play") ?? chapter.lessons[0];
    return first ? lockHint(chapter, first, done) : "Locked";
  }
  return "In progress";
}

function lessonTags(lesson: Lesson) {
  const tags: string[] = [];
  if (lesson.boss) tags.push("boss");
  if (lesson.kind === "outline") tags.push("outline");
  if (lesson.tool) tags.push("tool");
  if (lesson.bench) tags.push("bench");
  return tags;
}
