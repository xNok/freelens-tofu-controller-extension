import { describe, expect, it } from "vitest";
import { selectRecentTerraformEvents } from "./recent-events";

const event = (name: string, involvedObject: { apiVersion?: string; kind?: string }, lastTimestamp?: string) => ({
  name,
  involvedObject,
  lastTimestamp,
  metadata: { creationTimestamp: "2026-01-01T00:00:00Z" },
});

describe("selectRecentTerraformEvents", () => {
  it("keeps events about Terraforms, newest first, up to the limit", () => {
    const events = [
      event("old", { apiVersion: "infra.contrib.fluxcd.io/v1alpha2" }, "2026-01-02T00:00:00Z"),
      event("pod", { apiVersion: "v1", kind: "Pod" }, "2026-01-05T00:00:00Z"),
      event("new", { kind: "Terraform" }, "2026-01-04T00:00:00Z"),
      event("mid", { apiVersion: "infra.contrib.fluxcd.io/v1alpha1" }, "2026-01-03T00:00:00Z"),
    ];

    expect(selectRecentTerraformEvents(events).map((e) => e.name)).toEqual(["new", "mid", "old"]);
    expect(selectRecentTerraformEvents(events, 2).map((e) => e.name)).toEqual(["new", "mid"]);
  });

  it("falls back to the creation timestamp", () => {
    const events = [
      event("created", { kind: "Terraform" }),
      event("seen", { kind: "Terraform" }, "2026-01-02T00:00:00Z"),
    ];

    expect(selectRecentTerraformEvents(events).map((e) => e.name)).toEqual(["seen", "created"]);
  });
});
