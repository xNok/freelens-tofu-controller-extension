import { reconcileRequestPatch } from "../../common/terraform-constants";
import { patchWithNotification, TerraformMenuItem } from "./terraform-menu-item";

import type { Common } from "@freelensapp/extensions";

import type { Terraform } from "../k8s/terraform/terraform-v1alpha2";

export const TerraformReconcileMenuItem = ({ object, toolbar }: Common.Types.KubeObjectMenuItemProps<Terraform>) => {
  if (!object) return <></>;

  const reconcile = () =>
    patchWithNotification(object, reconcileRequestPatch(), {
      ok: `Reconciliation requested for ${object.getName()}`,
      action: "Reconcile",
    });

  return <TerraformMenuItem icon="refresh" title="Reconcile" toolbar={toolbar} onClick={reconcile} />;
};
