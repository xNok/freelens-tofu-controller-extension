import {
  Terraform,
  type TerraformCondition,
  type TerraformSpec,
  type TerraformStatus,
} from "../src/renderer/k8s/terraform/terraform-v1alpha2";

export function makeTerraform(
  name: string,
  {
    spec = {},
    status,
    namespace = "flux-system",
  }: { spec?: Partial<TerraformSpec>; status?: TerraformStatus; namespace?: string } = {},
): Terraform {
  return new Terraform({
    apiVersion: "infra.contrib.fluxcd.io/v1alpha2",
    kind: "Terraform",
    metadata: { name, namespace, uid: name, resourceVersion: "1", selfLink: "" },
    spec: { interval: "1m", sourceRef: { kind: "GitRepository", name: "repo" }, ...spec },
    status,
  });
}

export function ready(status: TerraformCondition["status"], message?: string): TerraformStatus {
  return { conditions: [{ type: "Ready", status, message }] };
}
