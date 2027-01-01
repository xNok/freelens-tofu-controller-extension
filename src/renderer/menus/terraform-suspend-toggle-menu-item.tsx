import { Terraform } from "../k8s/terraform/terraform-v1alpha2";
import { patchWithNotification, TerraformMenuItem } from "./terraform-menu-item";

import type { Common } from "@freelensapp/extensions";

export const TerraformSuspendToggleMenuItem = ({
  object,
  toolbar,
}: Common.Types.KubeObjectMenuItemProps<Terraform>) => {
  if (!object) return <></>;

  const set = (suspend: boolean) =>
    patchWithNotification(
      object,
      { spec: { suspend } },
      {
        ok: `${object.getName()} ${suspend ? "suspended" : "resumed"}`,
        action: suspend ? "Suspend" : "Resume",
      },
    );

  return Terraform.isSuspended(object) ? (
    <TerraformMenuItem icon="play_circle_outline" title="Resume" toolbar={toolbar} onClick={() => set(false)} />
  ) : (
    <TerraformMenuItem icon="pause_circle_filled" title="Suspend" toolbar={toolbar} onClick={() => set(true)} />
  );
};
