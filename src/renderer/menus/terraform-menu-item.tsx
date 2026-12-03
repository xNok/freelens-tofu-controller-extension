import { Renderer } from "@freelensapp/extensions";
import { Terraform } from "../k8s/terraform/terraform-v1alpha2";

const {
  Component: { Icon, MenuItem, Notifications },
} = Renderer;

export type TerraformPatch = Parameters<Renderer.K8sApi.KubeObjectStore<Terraform>["update"]>[1];

export interface TerraformMenuItemProps {
  icon: string;
  title: string;
  toolbar?: boolean;
  disabled?: boolean;
  onClick: () => void;
}

export const TerraformMenuItem = ({ icon, title, toolbar, disabled, onClick }: TerraformMenuItemProps) => (
  <MenuItem onClick={onClick} disabled={disabled}>
    <Icon material={icon} interactive={toolbar} title={title} />
    <span className="title">{title}</span>
  </MenuItem>
);

/**
 * Merge-patch the resource and report the outcome as a notification.
 */
export async function patchWithNotification(
  object: Terraform,
  patch: TerraformPatch,
  messages: { ok: string; action: string },
): Promise<void> {
  try {
    await Terraform.getStore<Terraform>().patch(object, patch, "merge");
    Notifications.ok(messages.ok);
  } catch (err) {
    Notifications.error(`${messages.action} failed: ${err}`);
  }
}
