import { describe, expect, it } from "vitest";

const sources = import.meta.glob(["../**/*.{ts,tsx,css}", "!../**/*.test.ts"], {
  query: "?raw",
  import: "default",
  eager: true,
});

describe("network surface", () => {
  it("does not call a host from application source", () => {
    const patterns = [/fetch\s*\(/, /XMLHttpRequest/, /WebSocket/, /sendBeacon/, /EventSource/, /https?:\/\//];
    const hits: string[] = [];
    for (const [path, text] of Object.entries(sources)) {
      if (typeof text !== "string") continue;
      for (const pattern of patterns) {
        if (pattern.test(text)) hits.push(`${path} matched ${pattern}`);
      }
    }
    expect(Object.keys(sources).length).toBeGreaterThan(10);
    expect(hits).toEqual([]);
  });
});
