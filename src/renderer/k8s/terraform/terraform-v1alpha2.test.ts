import { describe, expect, it } from "vitest";
import { makeTerraform, ready } from "../../../../test/terraform-fixtures";
import { Terraform } from "./terraform-v1alpha2";

describe("Terraform", () => {
  it("reads the Ready condition", () => {
    const t = makeTerraform("a", { status: ready("False", "plan failed") });
    expect(Terraform.getReadyStatus(t)).toBe("False");
    expect(Terraform.getReadyMessage(t)).toBe("plan failed");
    expect(Terraform.getReadyStatus(makeTerraform("b"))).toBeUndefined();
    expect(Terraform.getReadyMessage(makeTerraform("b"))).toBe("—");
  });

  it("treats a StateLocked condition or a pending lock as a held lock", () => {
    expect(Terraform.isLockHeld(makeTerraform("a"))).toBe(false);
    expect(
      Terraform.isLockHeld(makeTerraform("b", { status: { conditions: [{ type: "StateLocked", status: "True" }] } })),
    ).toBe(true);
    expect(Terraform.isLockHeld(makeTerraform("c", { status: { lock: { pending: "lock-1" } } }))).toBe(true);
  });

  it("displays the source with the Terraform's namespace by default", () => {
    expect(Terraform.getSourceRefDisplay(makeTerraform("a"))).toBe("GitRepository/flux-system/repo");
    expect(
      Terraform.getSourceRefDisplay(
        makeTerraform("b", { spec: { sourceRef: { kind: "OCIRepository", name: "oci", namespace: "src" } } }),
      ),
    ).toBe("OCIRepository/src/oci");
  });

  it("names the runner pod after the resource", () => {
    expect(Terraform.getRunnerPodName(makeTerraform("stack"))).toBe("stack-tf-runner");
  });
});
