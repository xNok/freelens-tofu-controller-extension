import { describe, expect, it } from "vitest";
import { makeTerraform } from "../../../test/terraform-fixtures";
import { forceUnlockTfstatePatch } from "./terraform-force-unlock-menu-item";

describe("forceUnlockTfstatePatch", () => {
  it("sets a one-shot unlock with the pending lock ID", () => {
    const t = makeTerraform("a", { status: { lock: { pending: "lock-1" } } });
    expect(forceUnlockTfstatePatch(t)).toEqual({ forceUnlock: "yes", lockIdentifier: "lock-1" });
    expect(forceUnlockTfstatePatch(makeTerraform("b"))).toEqual({ forceUnlock: "yes" });
  });

  it("keeps forceUnlock: auto and only passes the lock ID", () => {
    const auto = { tfstate: { forceUnlock: "auto" as const } };
    expect(
      forceUnlockTfstatePatch(makeTerraform("a", { spec: auto, status: { lock: { pending: "lock-1" } } })),
    ).toEqual({ lockIdentifier: "lock-1" });
    expect(forceUnlockTfstatePatch(makeTerraform("b", { spec: auto }))).toBeUndefined();
  });
});
