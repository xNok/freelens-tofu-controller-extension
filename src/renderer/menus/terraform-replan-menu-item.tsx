import { Common, Renderer } from "@freelensapp/extensions";
import { reconcileRequestPatch } from "../../common/terraform-constants";
import { isForbidden } from "../k8s/errors";
import { patchTerraformStatus, Terraform } from "../k8s/terraform/terraform-v1alpha2";
import { TerraformMenuItem } from "./terraform-menu-item";
import styles from "./terraform-replan-menu-item.module.scss";

const {
  Component: { ConfirmDialog, Notifications },
} = Renderer;

export const TerraformReplanMenuItem = ({ object, toolbar }: Common.Types.KubeObjectMenuItemProps<Terraform>) => {
  if (!object) return <></>;

  const name = object.getName();
  const ns = object.getNs() ?? "";
  const tfctlCommand = ns ? `tfctl replan ${name} -n ${ns}` : `tfctl replan ${name}`;

  const copyTfctlCommand = async () => {
    try {
      await navigator.clipboard.writeText(tfctlCommand);
      Notifications.ok("tfctl command copied to clipboard");
    } catch (err) {
      Notifications.error(`Copy failed: ${err}`);
    }
  };

  const replan = () => {
    ConfirmDialog.open({
      ok: async () => {
        try {
          // Mirror tfctl: PATCH /status to clear plan.pending, then PATCH the main
          // resource to request a reconcile. If the status PATCH is denied by RBAC on
          // the `terraforms/status` subresource, fall back to the spec-only path so
          // users without that permission still get a best-effort replan.
          let statusCleared = true;
          try {
            await patchTerraformStatus(object, { plan: { pending: "" } });
          } catch (statusErr) {
            if (!isForbidden(statusErr)) throw statusErr;
            statusCleared = false;
            Common.logger.warn(
              `[tofu-controller] replan: status patch denied, falling back to spec-only path: ${statusErr}`,
            );
          }

          await Terraform.getStore<Terraform>().patch(
            object,
            { ...reconcileRequestPatch(), spec: { approvePlan: "" } },
            "merge",
          );

          if (statusCleared) {
            Notifications.ok(`Replan requested for ${name}`);
          } else {
            Notifications.info(
              `Reconciliation requested for ${name} (status patch blocked — likely RBAC on terraforms/status). Run the tfctl command for a clean replan.`,
            );
          }
        } catch (err) {
          Notifications.error(`Replan failed: ${err}`);
        }
      },
      labelOk: "Replan",
      message: (
        <div className={styles.dialog}>
          <p>
            Request the controller to regenerate the plan for <b>{name}</b>?
          </p>
          <p className={styles.note}>
            The extension patches <code>/status</code> to clear <code>plan.pending</code> and patches the main spec to
            request a reconcile — the same operations <code>tfctl replan</code> performs. If the status patch is denied
            by RBAC, the extension falls back to a spec-only reconcile; in that case run the equivalent command instead:
          </p>
          <div className={styles.commandRow}>
            <code className={styles.command}>{tfctlCommand}</code>
            <button type="button" className={styles.copyButton} onClick={copyTfctlCommand}>
              Copy
            </button>
          </div>
        </div>
      ),
    });
  };

  return <TerraformMenuItem icon="restart_alt" title="Replan" toolbar={toolbar} onClick={replan} />;
};
