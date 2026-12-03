import { describe, expect, it } from "vitest";
import { makeTerraform } from "../../../test/terraform-fixtures";
import { planLabelSelector, sortPlanChunks } from "./plan-viewer";

describe("planLabelSelector", () => {
  it("selects by plan name and workspace, with a .json suffix in json mode", () => {
    const t = makeTerraform("stack");
    expect(planLabelSelector(t, "human")).toBe(
      "infra.contrib.fluxcd.io/plan-name=stack,infra.contrib.fluxcd.io/plan-workspace=default",
    );
    expect(planLabelSelector(makeTerraform("stack", { spec: { workspace: "prod" } }), "json")).toBe(
      "infra.contrib.fluxcd.io/plan-name=stack.json,infra.contrib.fluxcd.io/plan-workspace=prod",
    );
  });
});

describe("sortPlanChunks", () => {
  it("orders by the chunk annotation, an unannotated item first", () => {
    const chunk = (name: string, index?: string) => ({
      name,
      metadata: { annotations: index ? { "infra.contrib.fluxcd.io/plan-chunk": index } : undefined },
    });
    const sorted = sortPlanChunks([chunk("c", "2"), chunk("b", "1"), chunk("a"), chunk("d", "10")]);
    expect(sorted.map((c) => c.name)).toEqual(["a", "b", "c", "d"]);
  });
});
