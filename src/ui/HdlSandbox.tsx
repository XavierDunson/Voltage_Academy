import { useMemo, useState } from "react";
import { HDL_PRESETS, truthTable, type Bit } from "../lib/hdl";
import { Button, Card, Feedback, Field, Instrument, Kicker } from "./kit";
import "./hdl-sandbox.css";

const DEFAULT_PRESET = HDL_PRESETS[0]!;

export function HdlSandbox({ onSolved }: { onSolved?: () => void }) {
  const [presetId, setPresetId] = useState<string>(DEFAULT_PRESET.id);
  const [code, setCode] = useState<string>(DEFAULT_PRESET.code);
  const [probe, setProbe] = useState<Record<string, Bit>>({});

  const result = useMemo(() => truthTable(code, undefined, 4), [code]);
  const activePreset = HDL_PRESETS.find((item) => item.id === presetId && item.code === code) ?? null;

  function choosePreset(id: string) {
    const found = HDL_PRESETS.find((item) => item.id === id);
    if (!found) return;
    setPresetId(found.id);
    setCode(found.code);
    setProbe({});
    onSolved?.();
  }

  function handleCodeChange(next: string) {
    setCode(next);
    const matching = HDL_PRESETS.find((item) => item.code === next.trim());
    setPresetId(matching?.id ?? "");
    onSolved?.();
  }

  function toggleWire(name: string) {
    setProbe((prev) => ({
      ...prev,
      [name]: prev[name] === 1 ? 0 : 1,
    }));
    onSolved?.();
  }

  const probeIndex = useMemo(() => {
    if (!result.ok) return 0;
    let idx = 0;
    for (const name of result.vars) {
      idx = (idx << 1) | (probe[name] ?? 0);
    }
    return idx;
  }, [result, probe]);

  const probedRow = result.ok ? result.rows[probeIndex] : undefined;

  return (
    <Card
      className="hdl-sandbox"
      kicker={<Kicker n="HDL">Live combinational sandbox</Kicker>}
      title="Write a Verilog assign line and watch its truth table"
    >
      <div className="hdl-presets" role="group" aria-label="HDL examples">
        {HDL_PRESETS.map((preset) => (
          <Button
            key={preset.id}
            variant="ghost"
            size="sm"
            aria-label={`Load ${preset.label} preset`}
            aria-pressed={presetId === preset.id}
            onClick={() => choosePreset(preset.id)}
          >
            {preset.label}
          </Button>
        ))}
      </div>

      <Field
        label="Combinational expression (&, |, ^, ~, ? :, parentheses, up to 4 inputs)"
        value={code}
        onChange={(event) => handleCodeChange(event.target.value)}
        placeholder="assign y = sel ? d1 : d0;"
        autoComplete="off"
        spellCheck={false}
      />

      {activePreset ? <p className="hdl-note">{activePreset.note}</p> : null}

      {!result.ok ? (
        <Feedback tone="bad">{result.error}</Feedback>
      ) : (
        <div className="hdl-split">
          <div className="map-scroll hdl-table-wrap" role="region" aria-label="Live HDL truth table" tabIndex={0}>
            <table className="map hdl-table">
              <thead>
                <tr>
                  <th scope="col">Row</th>
                  {result.vars.map((name) => (
                    <th key={name} scope="col">
                      {name}
                    </th>
                  ))}
                  <th scope="col">{result.lhs}</th>
                </tr>
              </thead>
              <tbody>
                {result.rows.map((row) => {
                  const active = row.index === probeIndex;
                  return (
                    <tr key={row.index} className={active ? "is-probe" : undefined}>
                      <td>
                        <button
                          type="button"
                          className="hdl-row-btn"
                          aria-pressed={active}
                          onClick={() => {
                            setProbe({ ...row.inputs });
                            onSolved?.();
                          }}
                        >
                          m{row.index}
                        </button>
                      </td>
                      {result.vars.map((name) => (
                        <td key={name}>{row.inputs[name]}</td>
                      ))}
                      <td>
                        <span className={row.output === 1 ? "hdl-bit hdl-bit--hi" : "hdl-bit hdl-bit--lo"}>
                          {row.output}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="hdl-probe-panel">
            <Kicker>Probe inputs</Kicker>
            {result.vars.length > 0 ? (
              <div className="hdl-probe-bits" role="group" aria-label="Toggle input wires">
                {result.vars.map((name) => {
                  const val = probe[name] ?? 0;
                  return (
                    <Button
                      key={name}
                      variant="ghost"
                      size="sm"
                      className="hdl-wire-btn"
                      aria-label={`Toggle ${name}, currently ${val}`}
                      aria-pressed={val === 1}
                      onClick={() => toggleWire(name)}
                    >
                      {name} = {val}
                    </Button>
                  );
                })}
              </div>
            ) : (
              <p className="meta">Constant expression (no input wires).</p>
            )}

            <Instrument
              rows={[
                { label: "Output wire", value: result.lhs },
                { label: "Probed row", value: probedRow ? `m${probedRow.index} → ${result.lhs} = ${probedRow.output}` : "—" },
                { label: "Active rows", value: `${result.minterms.length} of ${result.rows.length}` },
                {
                  label: "Minterms",
                  value: result.minterms.length > 0 ? `Σm(${result.minterms.join(", ")})` : "none (always 0)",
                },
              ]}
            />
          </div>
        </div>
      )}
    </Card>
  );
}
