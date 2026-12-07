// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HdlSandbox } from "./HdlSandbox";

afterEach(() => cleanup());

describe("HdlSandbox", () => {
  it("renders the default 2:1 MUX truth table, switches presets, toggles probe wires, and handles syntax errors", async () => {
    const user = userEvent.setup();
    const onSolved = vi.fn();
    render(<HdlSandbox onSolved={onSolved} />);

    // Default preset is 2:1 MUX (8 rows, 4 active minterms)
    expect(screen.getByText("4 of 8")).toBeTruthy();
    expect(screen.getByText("Σm(1, 3, 6, 7)")).toBeTruthy();

    // Switch to Full-Adder Cout preset
    await user.click(screen.getByRole("button", { name: "Load Full-Adder Cout preset" }));
    expect(screen.getByText("Σm(3, 5, 6, 7)")).toBeTruthy();
    expect(onSolved).toHaveBeenCalled();

    // Toggle input wires a and b to 1 -> row m6 -> cout = 1
    await user.click(screen.getByRole("button", { name: /Toggle a/ }));
    await user.click(screen.getByRole("button", { name: /Toggle b/ }));
    expect(screen.getByText("m6 → cout = 1")).toBeTruthy();

    // Type a custom expression directly
    const input = screen.getByRole("textbox");
    fireEvent.change(input, { target: { value: "assign z = a & ~b;" } });
    expect(screen.getByText("1 of 4")).toBeTruthy();
    expect(screen.getByText("Σm(2)")).toBeTruthy();

    // Invalid syntax renders a friendly error message instead of crashing
    fireEvent.change(input, { target: { value: "assign z = a ? b;" } });
    expect(screen.getByRole("status").textContent).toMatch(/Missing ":"/);
  });
});
