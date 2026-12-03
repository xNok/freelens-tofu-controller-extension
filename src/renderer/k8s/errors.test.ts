import { describe, expect, it } from "vitest";
import { isForbidden } from "./errors";

describe("isForbidden", () => {
  it.each([
    'terraforms.infra.contrib.fluxcd.io "x" is forbidden',
    "Unauthorized",
    new Error("request failed with status code 403"),
  ])("recognizes %s", (err) => {
    expect(isForbidden(err)).toBe(true);
  });

  it.each(["not found", new Error("status code 500"), undefined])("rejects %s", (err) => {
    expect(isForbidden(err)).toBe(false);
  });
});
