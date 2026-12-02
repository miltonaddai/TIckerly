import { describe, expect, it } from "vitest";
import { uid } from "./crypto";

describe("uid", () => {
  it("generates unique ids", () => {
    const ids = new Set(Array.from({ length: 100 }, () => uid()));
    expect(ids.size).toBe(100);
  });
});
