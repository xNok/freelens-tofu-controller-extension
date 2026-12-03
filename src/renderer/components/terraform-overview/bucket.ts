import { Terraform } from "../../k8s/terraform/terraform-v1alpha2";

export interface Buckets {
  total: number;
  ready: number;
  notReady: number;
  inProgress: number;
  suspended: number;
  unknown: number;
  pendingPlans: Terraform[];
  failedItems: Terraform[];
  lockedItems: Terraform[];
}

/**
 * Count Terraforms by their Ready condition, and collect the ones that need attention.
 */
export function bucket(items: Terraform[]): Buckets {
  const b: Buckets = {
    total: items.length,
    ready: 0,
    notReady: 0,
    inProgress: 0,
    suspended: 0,
    unknown: 0,
    pendingPlans: [],
    failedItems: [],
    lockedItems: [],
  };
  for (const t of items) {
    const ready = Terraform.getCondition(t, "Ready");
    if (Terraform.isSuspended(t)) {
      b.suspended += 1;
    } else if (!ready) {
      b.unknown += 1;
    } else if (ready.status === "True") {
      b.ready += 1;
    } else if (ready.status === "False") {
      b.notReady += 1;
      b.failedItems.push(t);
    } else {
      b.inProgress += 1;
    }
    if (Terraform.getPendingPlan(t)) b.pendingPlans.push(t);
    if (Terraform.isLockHeld(t)) b.lockedItems.push(t);
  }
  return b;
}
