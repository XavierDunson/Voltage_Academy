// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { Button, ChoiceList, Dialog, Kicker, UnitTheme } from "./index";

afterEach(() => cleanup());

describe("kit", () => {
  it("renders a kicker number and an accent button", () => {
    render(
      <UnitTheme unit="B">
        <Kicker n="01">Workbench</Kicker>
        <Button variant="accent">Check</Button>
      </UnitTheme>,
    );
    expect(screen.getByText("01").className).toContain("kicker__n");
    expect(screen.getByRole("button", { name: "Check" }).className).toContain("btn-kit--accent");
    expect(document.querySelector("[data-unit='B']")).toBeTruthy();
  });

  it("moves a choice with the arrow keys and picks it with Enter", async () => {
    const user = userEvent.setup();
    const picked: string[] = [];
    render(
      <ChoiceList
        options={[
          { id: "a", label: "Alpha" },
          { id: "b", label: "Beta" },
        ]}
        onChoose={(id) => picked.push(id)}
      />,
    );
    const list = screen.getByRole("listbox");
    list.focus();
    await user.keyboard("{ArrowDown}{Enter}");
    expect(picked).toEqual(["b"]);
  });

  it("closes a dialog on Escape", async () => {
    const user = userEvent.setup();
    function Harness() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            Open
          </button>
          <Dialog open={open} title="Level up" onClose={() => setOpen(false)}>
            <button type="button">Back to the bench</button>
          </Dialog>
        </>
      );
    }
    render(<Harness />);
    await user.click(screen.getByRole("button", { name: "Open" }));
    expect(screen.getByRole("dialog", { name: "Level up" })).toBeTruthy();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
