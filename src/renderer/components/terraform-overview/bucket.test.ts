import { describe, expect, it } from "vitest";
import { makeTerraform, ready } from "../../../../test/terraform-fixtures";
import { bucket } from "./bucket";

describe("bucket", () => {
  it("counts each Terraform once by its Ready condition, suspension first", () => {
    const failed = makeTerraform("failed", { status: ready("False") });
    const b = bucket([
      makeTerraform("ready", { status: ready("True") }),
      failed,
      makeTerraform("progressing", { status: ready("Unknown") }),
      makeTerraform("new"),
      makeTerraform("suspended", { spec: { suspend: true }, status: ready("False") }),
    ]);

    expect(b).toMatchObject({ total: 5, ready: 1, notReady: 1, inProgress: 1, unknown: 1, suspended: 1 });
    expect(b.failedItems).toEqual([failed]);
  });

  it("collects pending plans and held locks independently of readiness", () => {
    const pending = makeTerraform("pending", { status: { ...ready("True"), plan: { pending: "plan-1" } } });
    const locked = makeTerraform("locked", { status: { lock: { pending: "lock-1" } } });
    const b = bucket([pending, locked]);

    expect(b.pendingPlans).toEqual([pending]);
    expect(b.lockedItems).toEqual([locked]);
  });
});
