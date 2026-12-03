import { type Common, Renderer } from "@freelensapp/extensions";
import { reconcileRequestPatch } from "../../common/terraform-constants";
import { Terraform, type TFStateSpec } from "../k8s/terraform/terraform-v1alpha2";
import { patchWithNotification, TerraformMenuItem } from "./terraform-menu-item";

const {
  Component: { ConfirmDialog },
} = Renderer;

/**
 * The `spec.tfstate` patch that asks the controller to release the state lock, or undefined when none is needed.
 * Mirrors tfctl: a resource already on `forceUnlock: auto` is not downgraded to the one-shot "yes".
 */
export function forceUnlockTfstatePatch(object: Terraform): TFStateSpec | undefined {
  const lockId = Terraform.getPendingLock(object);
  const lockIdentifier = lockId ? { lockIdentifier: lockId } : {};
  if (object.spec.tfstate?.forceUnlock === "auto") return lockId ? lockIdentifier : undefined;
  return { forceUnlock: "yes", ...lockIdentifier };
}

export const TerraformForceUnlockMenuItem = ({ object, toolbar }: Common.Types.KubeObjectMenuItemProps<Terraform>) => {
  if (!object) return <></>;

  const lockId = Terraform.getPendingLock(object);

  const unlock = () => {
    ConfirmDialog.open({
      ok: () => {
        const tfstatePatch = forceUnlockTfstatePatch(object);
        return patchWithNotification(
          object,
          { ...reconcileRequestPatch(), ...(tfstatePatch ? { spec: { tfstate: tfstatePatch } } : {}) },
          { ok: `Force unlock requested for ${object.getName()}`, action: "Force unlock" },
        );
      },
      labelOk: "Force unlock",
      message: (
        <p>
          Force-unlock the Terraform state for <b>{object.getName()}</b>?
          {lockId ? (
            <>
              {" "}
              Pending lock ID: <code>{lockId}</code>.
            </>
          ) : null}{" "}
          This is potentially destructive — only run it if you are certain no other apply is in flight.
        </p>
      ),
    });
  };

  return <TerraformMenuItem icon="lock_open" title="Force unlock" toolbar={toolbar} onClick={unlock} />;
};
