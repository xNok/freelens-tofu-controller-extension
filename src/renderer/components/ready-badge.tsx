import { Renderer } from "@freelensapp/extensions";
import { Terraform } from "../k8s/terraform/terraform-v1alpha2";

const {
  Component: { Badge },
} = Renderer;

/**
 * The Ready condition of a Terraform as a badge: no condition yet, Ready, Failed, or still reconciling.
 */
export const ReadyBadge = ({ object }: { object: Terraform }) => {
  const status = Terraform.getReadyStatus(object);
  if (!status) return <Badge label="Unknown" />;
  if (status === "True") return <Badge label="Ready" className="success" />;
  if (status === "False") return <Badge label="Failed" className="error" />;
  return <Badge label="Unknown" className="warning" />;
};
