import { describe, it, expect } from "vitest";
import { evaluate } from "../../../src/core/evaluator.js";

describe("evaluate", () => {
  it("returns true for exact match", () => {
    expect(evaluate("Paris", "Paris")).toBe(true);
  });

  it("is case insensitive", () => {
    expect(evaluate("paris", "Paris")).toBe(true);
    expect(evaluate("PARIS", "paris")).toBe(true);
  });

  it("trims whitespace", () => {
    expect(evaluate("  Paris  ", "Paris")).toBe(true);
    expect(evaluate("Paris", "  Paris  ")).toBe(true);
  });

  it("returns false for different answers", () => {
    expect(evaluate("London", "Paris")).toBe(false);
  });

  it("returns false for empty user answer when expected is non-empty", () => {
    expect(evaluate("", "Paris")).toBe(false);
  });

  it("returns true when both are empty", () => {
    expect(evaluate("", "")).toBe(true);
  });
});
