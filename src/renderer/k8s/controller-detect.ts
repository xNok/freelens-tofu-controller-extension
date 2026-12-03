import { Renderer } from "@freelensapp/extensions";
import {
  CONTROLLER_DEPLOYMENT_CANDIDATES,
  CONTROLLER_IMAGE_PATTERN,
  TERRAFORM_GROUP,
  TERRAFORM_PLURAL,
} from "../../common/terraform-constants";
import { isForbidden } from "./errors";

const {
  K8sApi: { crdApi, deploymentApi },
} = Renderer;

export interface ControllerStatus {
  crdInstalled: boolean;
  controllerDeployed: boolean;
  controllerReady: boolean;
  controllerImage?: string;
  controllerDeploymentName?: string;
  /** Last error encountered while detecting, if any (e.g. RBAC forbidden). */
  error?: string;
}

const crdName = `${TERRAFORM_PLURAL}.${TERRAFORM_GROUP}`;

export async function detectController(controllerNamespace: string): Promise<ControllerStatus> {
  const status: ControllerStatus = {
    crdInstalled: false,
    controllerDeployed: false,
    controllerReady: false,
  };

  try {
    const crd = await crdApi.get({ name: crdName });
    status.crdInstalled = Boolean(crd);
  } catch (err) {
    if (isForbidden(err)) status.error = `Cannot read CRDs: ${err}`;
    status.crdInstalled = false;
  }

  // 1) Look up by known deployment names first (fast path).
  for (const candidate of CONTROLLER_DEPLOYMENT_CANDIDATES) {
    try {
      const dep = await deploymentApi.get({ name: candidate, namespace: controllerNamespace });
      if (dep) {
        recordDeployment(status, dep, candidate);
        return status;
      }
    } catch (err) {
      if (isForbidden(err)) {
        status.error = `Cannot read deployments in ${controllerNamespace}: ${err}`;
        return status;
      }
      // 404s and other non-permission errors: try the next candidate.
    }
  }

  // 2) Fallback: scan all deployments in the namespace for one whose container image matches the controller.
  try {
    const all = (await deploymentApi.list({ namespace: controllerNamespace })) ?? [];
    for (const dep of all) {
      const image = dep.spec?.template?.spec?.containers?.find(
        (c) => typeof c.image === "string" && CONTROLLER_IMAGE_PATTERN.test(c.image),
      )?.image;
      if (image) {
        recordDeployment(status, dep, dep.getName(), image);
        return status;
      }
    }
  } catch (err) {
    if (isForbidden(err)) status.error = `Cannot list deployments in ${controllerNamespace}: ${err}`;
  }

  return status;
}

function recordDeployment(
  status: ControllerStatus,
  dep: { spec?: any; status?: any },
  name: string,
  image?: string,
): void {
  status.controllerDeployed = true;
  status.controllerDeploymentName = name;
  // Prefer the container that matched the controller image; known-name lookups fall
  // back to the first matching container, then the first container.
  const containers: { image?: unknown }[] = dep.spec?.template?.spec?.containers ?? [];
  const candidate =
    image ??
    containers.find((c) => typeof c.image === "string" && CONTROLLER_IMAGE_PATTERN.test(c.image))?.image ??
    containers[0]?.image;
  status.controllerImage = typeof candidate === "string" ? candidate : undefined;
  const ready = dep.status?.readyReplicas ?? 0;
  const desired = dep.status?.replicas ?? 0;
  status.controllerReady = ready > 0 && ready === desired;
}
