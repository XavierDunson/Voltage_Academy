// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import screensSource from "./screens.tsx?raw";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, Link } from "react-router-dom";
import { progressStore } from "../lib/progress";
import { LessonPage, LessonView } from "./screens";

afterEach(() => cleanup());
beforeEach(() => progressStore.reset());

function routed(initial: string) {
  return (
    <MemoryRouter initialEntries={[initial]}>
      <Link to="/learn/ohm/ohms-law">Open locked</Link>
      <Link to="/learn/units/rearrange">Open next</Link>
      <Routes>
        <Route path="/learn/:chapterId/:lessonId" element={<LessonPage />} />
      </Routes>
    </MemoryRouter>
  );
}

describe("lesson navigation", () => {
  it("does not special-case a chapter id in the screen source", () => {
    expect(screensSource.includes('=== "kirchhoff"')).toBe(false);
    expect(screensSource.includes("=== 'kirchhoff'")).toBe(false);
  });

  it("keeps a locked lesson on screen when the route changes", async () => {
    const user = userEvent.setup();
    render(routed("/learn/units/prefixes"));
    expect(screen.getByRole("heading", { level: 1 }).textContent).toMatch(/Prefixes/);
    await user.click(screen.getByRole("link", { name: "Open locked" }));
    expect(screen.getByRole("heading", { level: 1 }).textContent).toMatch(/Ohm/);
    expect(screen.getByText(/previous boss/)).toBeTruthy();
  });

  it("does not change hook order when an open lesson becomes a locked one", () => {
    const { rerender } = render(
      <MemoryRouter>
        <LessonView chapterId="units" lessonId="prefixes" />
      </MemoryRouter>,
    );
    expect(screen.getByRole("heading", { level: 1 }).textContent).toMatch(/Prefixes/);
    rerender(
      <MemoryRouter>
        <LessonView chapterId="ohm" lessonId="ohms-law" />
      </MemoryRouter>,
    );
    expect(screen.getByRole("heading", { level: 1 }).textContent).toMatch(/Ohm/);
    expect(screen.getByText(/previous boss/)).toBeTruthy();
  });

  it("does not carry problems-done into the next lesson", async () => {
    const user = userEvent.setup();
    progressStore.completeLesson("units/prefixes");
    render(routed("/learn/units/scientific"));
    const prompt = screen.getByText(/µF is how many farads/);
    const match = prompt.textContent?.match(/([\d.]+)\s*µF/);
    expect(match?.[1]).toBeTruthy();
    await user.type(screen.getByRole("textbox"), `${match?.[1]}e-6`);
    await user.click(screen.getByRole("button", { name: "Check" }));
    await waitFor(() => expect(progressStore.get().lessons).toContain("units/scientific"));
    await user.click(screen.getByRole("link", { name: "Open next" }));
    expect(screen.getByRole("heading", { level: 1 }).textContent).toMatch(/Rearrange/);
    expect(progressStore.get().lessons).not.toContain("units/rearrange");
  });
});
