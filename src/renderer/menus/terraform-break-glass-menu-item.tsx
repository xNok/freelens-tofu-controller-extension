import { type Common, Renderer } from "@freelensapp/extensions";
import { ANNOTATIONS, reconcileRequestPatch } from "../../common/terraform-constants";
import { Terraform } from "../k8s/terraform/terraform-v1alpha2";
import { TerraformMenuItem } from "./terraform-menu-item";

const {
  Component: { ConfirmDialog, Notifications, createTerminalTab, terminalStore },
} = Renderer;

export const TerraformBreakGlassMenuItem = ({ object, toolbar }: Common.Types.KubeObjectMenuItemProps<Terraform>) => {
  if (!object) return <></>;

  const breakGlass = () => {
    ConfirmDialog.open({
      ok: async () => {
        try {
          const ns = object.getNs();
          if (!ns) throw new Error("Terraform resource has no namespace");
          const pod = Terraform.getRunnerPodName(object);
          const now = new Date();
          const reconcile = reconcileRequestPatch(now);

          await Terraform.getStore<Terraform>().patch(
            object,
            {
              metadata: {
                annotations: {
                  ...reconcile.metadata.annotations,
                  [ANNOTATIONS.breakTheGlassRequest]: now.toISOString(),
                },
              },
            },
            "merge",
          );

          const tab = createTerminalTab({ title: `tf break-glass: ${object.getName()}` });
          const command = `kubectl exec -it -n ${ns} ${pod} -- sh`;
          await terminalStore.sendCommand(command, { tabId: tab.id, enter: true });

          Notifications.ok(
            `Break-glass requested for ${object.getName()}. Waiting for runner pod ${pod} to enter break-glass mode…`,
          );
        } catch (err) {
          Notifications.error(`Break-glass failed: ${err}`);
        }
      },
      labelOk: "Break the glass",
      message: (
        <p>
          Open an interactive shell on the runner pod for <b>{object.getName()}</b>?
          <br />
          The reconciler will pause and the pod will stay alive until the annotation is removed.
        </p>
      ),
    });
  };

  return <TerraformMenuItem icon="bug_report" title="Break glass" toolbar={toolbar} onClick={breakGlass} />;
};
