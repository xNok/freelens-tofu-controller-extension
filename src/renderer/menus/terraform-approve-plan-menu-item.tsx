import { type Common, Renderer } from "@freelensapp/extensions";
import { Terraform } from "../k8s/terraform/terraform-v1alpha2";
import { patchWithNotification, TerraformMenuItem } from "./terraform-menu-item";

const {
  Component: { ConfirmDialog },
} = Renderer;

export const TerraformApprovePlanMenuItem = ({ object, toolbar }: Common.Types.KubeObjectMenuItemProps<Terraform>) => {
  if (!object) return <></>;

  const name = object.getName();
  const pending = Terraform.getPendingPlan(object);
  const isAutoApprove = object.spec.approvePlan === "auto";

  const approve = (planId: string) => {
    ConfirmDialog.open({
      ok: () =>
        patchWithNotification(
          object,
          { spec: { approvePlan: planId } },
          {
            ok: planId === "auto" ? `Auto-approval enabled for ${name}` : `Approved plan ${planId} for ${name}`,
            action: "Approval",
          },
        ),
      labelOk: "Approve",
      message: (
        <p>
          {planId === "auto" ? (
            <>
              Enable <b>auto-approval</b> for <b>{name}</b>? All future plans will be applied without confirmation.
            </>
          ) : (
            <>
              Approve plan <b>{planId}</b> for <b>{name}</b>?
            </>
          )}
        </p>
      ),
    });
  };

  return (
    <>
      <TerraformMenuItem
        icon="check_circle"
        title="Approve plan"
        toolbar={toolbar}
        disabled={!pending}
        onClick={() => {
          if (pending) approve(pending);
        }}
      />
      <TerraformMenuItem
        icon="all_inclusive"
        title="Auto-approve"
        toolbar={toolbar}
        disabled={isAutoApprove}
        onClick={() => approve("auto")}
      />
    </>
  );
};
