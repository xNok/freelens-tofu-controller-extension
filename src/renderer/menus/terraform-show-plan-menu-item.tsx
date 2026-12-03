import { showPlanInDock } from "../details/plan-viewer";
import { TerraformMenuItem } from "./terraform-menu-item";

import type { Common } from "@freelensapp/extensions";

import type { Terraform } from "../k8s/terraform/terraform-v1alpha2";

export const TerraformShowPlanMenuItem = ({ object, toolbar }: Common.Types.KubeObjectMenuItemProps<Terraform>) => {
  if (!object) return <></>;

  return (
    <TerraformMenuItem
      icon="receipt_long"
      title="Show plan"
      toolbar={toolbar}
      onClick={() => void showPlanInDock(object)}
    />
  );
};
