import { describe, expect, it } from "vitest";
import { reconcileRequestPatch } from "./terraform-constants";

describe("reconcileRequestPatch", () => {
  it("annotates the resource with the request time, as flux reconcile does", () => {
    expect(reconcileRequestPatch(new Date("2026-01-02T03:04:05Z"))).toEqual({
      metadata: { annotations: { "reconcile.fluxcd.io/requestedAt": "2026-01-02T03:04:05.000Z" } },
    });
  });
});
