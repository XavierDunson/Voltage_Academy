import { useId, useState } from "react";
import { crosswalkOutputs, crosswalkStep, type CrosswalkState } from "../lib/fsm";
import { Button, Card, Chip, Feedback, Instrument, Kicker, Seg } from "./kit";
import "./fsm-lab.css";

interface BubbleSpec {
  id: CrosswalkState;
  code: "00" | "01" | "10" | "11";
  cx: number;
  cy: number;
  outLine: string;
}

const BUBBLES: readonly BubbleSpec[] = [
  { id: "NS_GREEN", code: "00", cx: 148, cy: 78, outLine: "NS:G · EW:R · WALK:0" },
  { id: "NS_YELLOW", code: "01", cx: 486, cy: 78, outLine: "NS:Y · EW:R · WALK:0" },
  { id: "EW_GREEN", code: "10", cx: 486, cy: 242, outLine: "NS:R · EW:G · WALK:1" },
  { id: "EW_YELLOW", code: "11", cx: 148, cy: 242, outLine: "NS:R · EW:Y · WALK:0" },
];

const GRID_X = [40, 80, 120, 160, 200, 240, 280, 320, 360, 400, 440, 480, 520, 560, 600];
const GRID_Y = [40, 80, 120, 160, 200, 240, 280];

export function FsmLab({ onSolved }: { onSolved?: () => void }) {
  const [state, setState] = useState<CrosswalkState>("NS_GREEN");
  const [req, setReq] = useState(false);
  const [edges, setEdges] = useState(0);
  const [note, setNote] = useState("Ready at NS_GREEN (00). Toggle Walk Request (X=1) or step the rising clock edge.");

  const uid = useId().replace(/:/g, "");
  const dimMarker = `fsm-arr-${uid}`;
  const hotMarker = `fsm-arr-hot-${uid}`;

  const info = crosswalkOutputs(state);
  const nextInfo = crosswalkStep(state, req);

  function handleStep() {
    const next = crosswalkStep(state, req);
    const held = next.state === state;
    setState(next.state);
    setEdges((count) => count + 1);
    setNote(
      held
        ? `Clock edge ↑: X = 1 kept ${next.state} (${next.code}) active so Walk stays lit.`
        : `Clock edge ↑: ${state} (${info.code}) → ${next.state} (${next.code}).`,
    );
    onSolved?.();
  }

  function handleReset() {
    setState("NS_GREEN");
    setEdges(0);
    setNote("Reset pulsed: state register returned to NS_GREEN (00).");
  }

  const nextKey = `${state}->${nextInfo.state}`;

  return (
    <Card accent className="fsm-lab" kicker={<Kicker n="01">FSM explorer</Kicker>} title="Campus crosswalk controller (Moore)">
      <p className="fsm-sub">
        A Moore machine&apos;s outputs depend solely on the stored state (Q1, Q0). Toggle the crosswalk request bit and pulse the clock to watch the state register advance.
      </p>
      <div className="fsm-layout">
        <div className="stage-frame fsm-stage">
          <svg
            viewBox="0 0 640 320"
            className="fsm-svg"
            role="img"
            aria-label={`Campus crosswalk Moore FSM diagram currently in state ${info.state} (${info.code}), next state ${nextInfo.state} (${nextInfo.code})`}
          >
            <defs>
              <marker id={dimMarker} markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
                <path d="M0 0 L7 3 L0 6 Z" fill="var(--ink)" />
              </marker>
              <marker id={hotMarker} markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
                <path d="M0 0 L7 3 L0 6 Z" fill="var(--accent)" />
              </marker>
            </defs>

            <rect width="640" height="320" className="fsm-bg" />
            <g>
              {GRID_X.map((x) => (
                <line key={`vx-${x}`} x1={x} y1="0" x2={x} y2="320" className="fsm-grid" />
              ))}
              {GRID_Y.map((y) => (
                <line key={`hy-${y}`} x1="0" y1={y} x2="640" y2={y} className="fsm-grid" />
              ))}
            </g>

            {/* Reset stub into 00 */}
            <path d="M22 78 L58 78" className="fsm-edge" markerEnd={`url(#${dimMarker})`} />
            <text x="22" y="68" className="fsm-edge-label">
              Reset
            </text>

            {/* 00 -> 01 */}
            <path
              d="M234 78 L398 78"
              className={nextKey === "NS_GREEN->NS_YELLOW" ? "fsm-edge is-next" : "fsm-edge"}
              markerEnd={`url(#${nextKey === "NS_GREEN->NS_YELLOW" ? hotMarker : dimMarker})`}
            />
            <text
              x="317"
              y="66"
              textAnchor="middle"
              className={nextKey === "NS_GREEN->NS_YELLOW" ? "fsm-edge-label is-next" : "fsm-edge-label"}
            >
              always
            </text>

            {/* 01 -> 10 */}
            <path
              d="M486 120 L486 196"
              className={nextKey === "NS_YELLOW->EW_GREEN" ? "fsm-edge is-next" : "fsm-edge"}
              markerEnd={`url(#${nextKey === "NS_YELLOW->EW_GREEN" ? hotMarker : dimMarker})`}
            />
            <text
              x="498"
              y="162"
              className={nextKey === "NS_YELLOW->EW_GREEN" ? "fsm-edge-label is-next" : "fsm-edge-label"}
            >
              always
            </text>

            {/* 10 -> 11 */}
            <path
              d="M400 242 L236 242"
              className={nextKey === "EW_GREEN->EW_YELLOW" ? "fsm-edge is-next" : "fsm-edge"}
              markerEnd={`url(#${nextKey === "EW_GREEN->EW_YELLOW" ? hotMarker : dimMarker})`}
            />
            <text
              x="317"
              y="260"
              textAnchor="middle"
              className={nextKey === "EW_GREEN->EW_YELLOW" ? "fsm-edge-label is-next" : "fsm-edge-label"}
            >
              X = 0
            </text>

            {/* 10 -> 10 self-loop (X = 1) */}
            <path
              d="M570 228 C622 214, 622 270, 572 256"
              className={nextKey === "EW_GREEN->EW_GREEN" ? "fsm-edge is-next" : "fsm-edge"}
              markerEnd={`url(#${nextKey === "EW_GREEN->EW_GREEN" ? hotMarker : dimMarker})`}
            />
            <text
              x="598"
              y="208"
              textAnchor="middle"
              className={nextKey === "EW_GREEN->EW_GREEN" ? "fsm-edge-label is-next" : "fsm-edge-label"}
            >
              X = 1
            </text>

            {/* 11 -> 00 */}
            <path
              d="M148 200 L148 124"
              className={nextKey === "EW_YELLOW->NS_GREEN" ? "fsm-edge is-next" : "fsm-edge"}
              markerEnd={`url(#${nextKey === "EW_YELLOW->NS_GREEN" ? hotMarker : dimMarker})`}
            />
            <text
              x="136"
              y="162"
              textAnchor="end"
              className={nextKey === "EW_YELLOW->NS_GREEN" ? "fsm-edge-label is-next" : "fsm-edge-label"}
            >
              always
            </text>

            {/* Center Moore summary box */}
            <rect x="246" y="130" width="142" height="58" rx="12" className="fsm-center-card" />
            <text x="317" y="148" textAnchor="middle" className="fsm-center-title">
              MOORE REGISTER
            </text>
            <text x="317" y="165" textAnchor="middle" className="fsm-center-val">
              Q={info.code} → Q+={nextInfo.code}
            </text>
            <text x="317" y="180" textAnchor="middle" className="fsm-edge-label">
              {info.walk ? "WALK ACTIVE" : "NO WALK"}
            </text>

            {/* State bubbles */}
            {BUBBLES.map((bubble) => {
              const active = bubble.id === state;
              return (
                <g key={bubble.id}>
                  <rect
                    x={bubble.cx - 84}
                    y={bubble.cy - 40}
                    width="168"
                    height="80"
                    rx="18"
                    className={active ? "fsm-bubble is-active" : "fsm-bubble"}
                  />
                  <text
                    x={bubble.cx}
                    y={bubble.cy - 14}
                    textAnchor="middle"
                    className={active ? "fsm-bubble-code is-active" : "fsm-bubble-code"}
                  >
                    {bubble.code} · {bubble.id}
                  </text>
                  <text x={bubble.cx} y={bubble.cy + 8} textAnchor="middle" className="fsm-bubble-name">
                    {active ? "CURRENT STATE" : "MOORE STATE"}
                  </text>
                  <text x={bubble.cx} y={bubble.cy + 26} textAnchor="middle" className="fsm-bubble-out">
                    {bubble.outLine}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="fsm-panel">
          <div className="fsm-controls">
            <Seg
              label="Crosswalk input X"
              value={req ? "req" : "auto"}
              options={[
                { id: "auto", label: "Auto Cycle" },
                { id: "req", label: "Walk Request (X=1)" },
              ]}
              onChange={(id) => setReq(id === "req")}
            />
            <div className="fsm-actions">
              <Button variant="primary" size="sm" icon="play" onClick={handleStep}>
                Step Clock ↑
              </Button>
              <Button variant="ghost" size="sm" icon="reset" onClick={handleReset}>
                Reset (00)
              </Button>
            </div>
          </div>

          <div className="fsm-chips" aria-label="State register bits">
            <span className="fsm-chip-item">
              <Chip n={info.bits[0]} active={info.bits[0] === 1} size="sm" /> Q1
            </span>
            <span className="fsm-chip-item">
              <Chip n={info.bits[1]} active={info.bits[1] === 1} size="sm" /> Q0
            </span>
            <span className="fsm-chip-item">
              <Chip n={edges} size="sm" /> Clock edges
            </span>
          </div>

          <Instrument
            rows={[
              { label: "Current State (Q1, Q0)", value: `${info.state} (${info.code})` },
              { label: "Next State (Q1+, Q0+)", value: `${nextInfo.state} (${nextInfo.code})` },
              { label: "NS Light", value: info.nsLight },
              { label: "EW Light", value: info.ewLight },
              { label: "Walk", value: info.walk ? "WALK (1)" : "DON'T WALK (0)" },
            ]}
          />

          <Feedback tone={info.walk ? "ok" : "info"}>{note}</Feedback>
        </div>
      </div>
    </Card>
  );
}
