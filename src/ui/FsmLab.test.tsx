// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FsmLab } from "./FsmLab";
import { UnitTheme } from "./kit";

afterEach(() => cleanup());

describe("FsmLab", () => {
  it("steps through all 4 Moore states in Auto Cycle, holds EW_GREEN on Walk Request (X=1), and resets to 00", async () => {
    const user = userEvent.setup();
    const onSolved = vi.fn();
    render(
      <UnitTheme unit="C">
        <FsmLab onSolved={onSolved} />
      </UnitTheme>,
    );

    expect(screen.getByText("NS_GREEN (00)")).toBeTruthy();
    expect(screen.getByText("NS_YELLOW (01)")).toBeTruthy();
    expect(screen.getByText("DON'T WALK (0)")).toBeTruthy();

    const stepBtn = screen.getByRole("button", { name: /Step Clock/i });
    await user.click(stepBtn);
    expect(onSolved).toHaveBeenCalledTimes(1);
    expect(screen.getByText("NS_YELLOW (01)")).toBeTruthy();
    expect(screen.getByText("EW_GREEN (10)")).toBeTruthy();

    await user.click(stepBtn);
    expect(onSolved).toHaveBeenCalledTimes(2);
    expect(screen.getByText("EW_GREEN (10)")).toBeTruthy();
    expect(screen.getByText("WALK (1)")).toBeTruthy();

    // Switch to Walk Request (X=1): Next state holds EW_GREEN (10)
    await user.click(screen.getByRole("button", { name: "Walk Request (X=1)" }));
    expect(screen.getAllByText("EW_GREEN (10)")).toHaveLength(2);

    await user.click(stepBtn);
    expect(screen.getAllByText("EW_GREEN (10)")).toHaveLength(2);
    expect(screen.getByText("WALK (1)")).toBeTruthy();

    // Switch back to Auto Cycle and step to EW_YELLOW (11)
    await user.click(screen.getByRole("button", { name: "Auto Cycle" }));
    await user.click(stepBtn);
    expect(screen.getByText("EW_YELLOW (11)")).toBeTruthy();
    expect(screen.getByText("DON'T WALK (0)")).toBeTruthy();

    // Reset returns to NS_GREEN (00)
    await user.click(screen.getByRole("button", { name: /Reset \(00\)/i }));
    expect(screen.getByText("NS_GREEN (00)")).toBeTruthy();
  });
});
