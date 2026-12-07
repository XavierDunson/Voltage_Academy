import {
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type ElementType,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { Link } from "react-router-dom";
import { Icon, type IconName } from "./Icons";
import { unitFor, type UnitId } from "../theme/units";

type ButtonVariant = "primary" | "accent" | "ghost" | "quiet";

function cx(...parts: Array<string | false | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export function Button({
  variant = "primary",
  size = "md",
  icon,
  className,
  children,
  to,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: "md" | "sm";
  icon?: IconName;
  to?: string;
}) {
  const cls = cx("btn-kit", `btn-kit--${variant}`, `btn-kit--${size}`, className);
  const body = (
    <>
      {icon ? <Icon name={icon} /> : null}
      {children}
    </>
  );
  if (to) return <Link to={to} className={cls}>{body}</Link>;
  return (
    <button type="button" className={cls} {...props}>
      {body}
    </button>
  );
}

export function IconButton({
  label,
  icon,
  variant = "plain",
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string; icon: IconName; variant?: "plain" | "line" }) {
  return (
    <button type="button" aria-label={label} className={cx("icon-btn", variant === "line" && "icon-btn--line", className)} {...props}>
      <Icon name={icon} />
    </button>
  );
}

export function Kicker({ n, children, className }: { n?: string; children?: ReactNode; className?: string }) {
  return (
    <p className={cx("kicker", className)}>
      {n ? <span className="kicker__n">{n}</span> : null}
      {children}
    </p>
  );
}

export function SectionHead({
  n,
  kicker,
  title,
  lead,
  titleAs = "h2",
  className,
}: {
  n?: string;
  kicker: string;
  title: string;
  lead?: ReactNode;
  titleAs?: "h1" | "h2";
  className?: string;
}) {
  const Title = titleAs;
  return (
    <header className={cx("section-head", className)}>
      <Kicker n={n}>{kicker}</Kicker>
      <Title>{title}</Title>
      {lead ? <p className="lead">{lead}</p> : null}
    </header>
  );
}

export function Frost({ as, className, children }: { as?: ElementType; className?: string; children: ReactNode }) {
  const Tag = as ?? "div";
  return <Tag className={cx("frost", className)}>{children}</Tag>;
}

export function Card({
  accent,
  icon,
  kicker,
  title,
  cta,
  children,
  className,
}: {
  accent?: boolean;
  icon?: ReactNode;
  kicker?: ReactNode;
  title?: ReactNode;
  cta?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <article className={cx("pcard", accent && "pcard--accent", className)}>
      {icon ? <div className="pcard__icon">{icon}</div> : null}
      {kicker}
      {title ? <h3 className="pcard__title">{title}</h3> : null}
      {children}
      {cta ? <div className="pcard__cta">{cta}</div> : null}
    </article>
  );
}

export function Steps({ items }: { items: { lead: string; text?: string }[] }) {
  return (
    <ol className="steps">
      {items.map((item, index) => (
        <li key={`${item.lead}-${index}`}>
          <span className="steps__n">{index + 1}</span>
          <p>
            <strong>{item.lead}</strong> {item.text}
          </p>
        </li>
      ))}
    </ol>
  );
}

export function Feats({ items }: { items: { icon: IconName; title: string; text: string }[] }) {
  return (
    <ul className="feats">
      {items.map((item) => (
        <li key={item.title}>
          <Icon name={item.icon} />
          <div>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Block({ title, sub, children, className }: { title: ReactNode; sub?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={cx("block", className)}>
      <div className="block__side">
        <div className="block__title">{title}</div>
        {sub ? <div className="block__sub">{sub}</div> : null}
      </div>
      <div className="block__main">{children}</div>
    </div>
  );
}

export function Tiles({ items }: { items: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="tiles">
      {items.map((item) => (
        <div key={item.label}>
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Chip({
  n,
  active,
  done,
  locked,
  size = "md",
}: {
  n: ReactNode;
  active?: boolean;
  done?: boolean;
  locked?: boolean;
  size?: "md" | "sm";
}) {
  return <span className={cx("chip", size === "sm" && "chip--sm", active && "is-active", done && "is-done", locked && "is-locked")}>{n}</span>;
}

export function Dot({ state = "open", kind }: { state?: "done" | "open" | "locked"; kind?: string }) {
  return <span className="dot" data-state={state} data-kind={kind} />;
}

export function Seg({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { id: string; label: string }[];
  onChange: (id: string) => void;
}) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {options.map((option) => (
        <button key={option.id} type="button" aria-pressed={value === option.id} onClick={() => onChange(option.id)}>
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function Toggle({
  pressed,
  onClick,
  icon,
  children,
  label,
}: {
  pressed: boolean;
  onClick: () => void;
  icon?: IconName;
  children?: ReactNode;
  label: string;
}) {
  return (
    <button type="button" className="toggle" aria-pressed={pressed} aria-label={label} onClick={onClick}>
      {icon ? <Icon name={icon} /> : null}
      {children ? <span className="toggle__label">{children}</span> : null}
    </button>
  );
}

export function Toolbar({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("toolbar", className)}>{children}</div>;
}

function moveRail(event: React.KeyboardEvent<HTMLDivElement>) {
  const keys = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"];
  if (!keys.includes(event.key)) return;
  const buttons = [...event.currentTarget.querySelectorAll<HTMLButtonElement>("[data-rail-item]")];
  if (!buttons.length) return;
  const current = buttons.indexOf(document.activeElement as HTMLButtonElement);
  let next = current;
  if (event.key === "Home") next = 0;
  else if (event.key === "End") next = buttons.length - 1;
  else if (event.key === "ArrowRight" || event.key === "ArrowDown") next = Math.min(buttons.length - 1, Math.max(0, current) + 1);
  else next = Math.max(0, current - 1);
  event.preventDefault();
  buttons[next]?.focus();
}

export function Rail({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={cx("rail", className)} role="listbox" aria-label={label} onKeyDown={moveRail}>
      {children}
    </div>
  );
}

export function RailCard({
  title,
  current,
  locked,
  onSelect,
  children,
}: {
  title: string;
  current?: boolean;
  locked?: boolean;
  onSelect?: () => void;
  children?: ReactNode;
}) {
  return (
    <button type="button" className="rail-card" data-rail-item="" role="option" aria-current={current ? "true" : undefined} aria-selected={current || undefined} onClick={onSelect}>
      <span className="rail-card__thumb">{children}</span>
      <span className="rail-card__name">{title}</span>
      {locked ? (
        <span className="rail-card__lock">
          <Icon name="lock" />
        </span>
      ) : null}
    </button>
  );
}

export function ProgressSegments({ segments }: { segments: Array<"cur" | "ok" | "hint" | "skip" | "todo"> }) {
  return (
    <div className="segments" aria-hidden="true">
      {segments.map((kind, index) => (
        <span key={index} className={kind === "todo" ? "segments__bit" : `segments__bit is-${kind}`} />
      ))}
    </div>
  );
}

export function Meter({ value, max, label }: { value: number; max: number; label?: string }) {
  const pct = Math.max(0, Math.min(100, max <= 0 ? 0 : (value / max) * 100));
  return (
    <div className="meter">
      <div className="meter__track" role="meter" aria-valuemin={0} aria-valuemax={max} aria-valuenow={Math.round(value)} aria-label={label}>
        <span style={{ width: `${pct}%` }} />
      </div>
      {label ? <span className="meter__label">{label}</span> : null}
    </div>
  );
}

export function Level({ bars = 1, label }: { bars?: 1 | 2 | 3; label?: string }) {
  return (
    <span className="level-pill" title={label} aria-label={label}>
      {[1, 2, 3].map((bar) => (
        <i key={bar} className={bar <= bars ? "is-on" : undefined} />
      ))}
    </span>
  );
}

export function Feedback({ tone, children }: { tone: "ok" | "bad" | "hint" | "info"; children: ReactNode }) {
  const icon: IconName = tone === "ok" ? "check" : tone === "bad" ? "x" : tone === "hint" ? "hint" : "lesson";
  return (
    <p className={cx("feedback", "feedback-kit", `feedback-kit--${tone}`, tone === "ok" && "good", tone === "bad" && "is-nudge")} role="status">
      <Icon name={icon} />
      <span>{children}</span>
    </p>
  );
}

export function Tip({ children }: { children: ReactNode }) {
  return <span className="tip">{children}</span>;
}

export function Toast({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div className="toast" role="status">
      {message}
    </div>
  );
}

export function Sheet({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: ReactNode }) {
  if (!open) return null;
  return (
    <div className="sheet" role="dialog" aria-modal="true" aria-label={title}>
      <div className="sheet__bar">
        <h2>{title}</h2>
        <IconButton label="Close" icon="x" onClick={onClose} />
      </div>
      {children}
    </div>
  );
}

export function Dialog({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useEffect(() => {
    if (!open) return;
    const trigger = document.activeElement as HTMLElement | null;
    const root = ref.current;
    const focusable = () =>
      [...(root?.querySelectorAll<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])') ?? [])];
    focusable()[0]?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab") return;
      const nodes = focusable();
      if (!nodes.length) return;
      const first = nodes[0]!;
      const last = nodes[nodes.length - 1]!;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      trigger?.focus();
    };
  }, [open]);
  if (!open) return null;
  return (
    <div className="dialog-scrim">
      <div ref={ref} className="dialog" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <h2 id={titleId}>{title}</h2>
        {children}
      </div>
    </div>
  );
}

export function Instrument({ rows, children, className }: { rows?: { label: string; value: ReactNode }[]; children?: ReactNode; className?: string }) {
  return (
    <div className={cx("instrument", className)}>
      {rows ? (
        <dl>
          {rows.map((row) => (
            <div key={row.label}>
              <dt>{row.label}</dt>
              <dd>{row.value}</dd>
            </div>
          ))}
        </dl>
      ) : (
        children
      )}
    </div>
  );
}

export function Field({ label, unit, ...props }: { label: string; unit?: string } & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <label className="field" htmlFor={id}>
      <span>{label}</span>
      <span className="field__box">
        <input id={id} {...props} />
        {unit ? <span className="field__unit">{unit}</span> : null}
      </span>
    </label>
  );
}

export function ChoiceList({
  options,
  onChoose,
  className,
}: {
  options: { id: string; label: string }[];
  onChoose: (id: string) => void;
  className?: string;
}) {
  const [cursor, setCursor] = useState(0);
  return (
    <div
      className={cx("choices", className)}
      role="listbox"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "ArrowDown") {
          event.preventDefault();
          setCursor((n) => Math.min(options.length - 1, n + 1));
        } else if (event.key === "ArrowUp") {
          event.preventDefault();
          setCursor((n) => Math.max(0, n - 1));
        } else if (event.key === "Home") {
          event.preventDefault();
          setCursor(0);
        } else if (event.key === "End") {
          event.preventDefault();
          setCursor(Math.max(0, options.length - 1));
        } else if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          const option = options[cursor];
          if (option) onChoose(option.id);
        }
      }}
    >
      {options.map((option, index) => (
        <button key={option.id} type="button" role="option" aria-selected={index === cursor} className={cx("choice", index === cursor && "on")} onClick={() => { setCursor(index); onChoose(option.id); }}>
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function UnitTheme({ unit, chapterId, className, children }: { unit?: UnitId; chapterId?: string; className?: string; children: ReactNode }) {
  const resolved = unit ?? unitFor(chapterId ?? "");
  return (
    <div data-unit={resolved} className={className}>
      {children}
    </div>
  );
}

export function useUnit(chapterId: string): UnitId {
  return unitFor(chapterId);
}
