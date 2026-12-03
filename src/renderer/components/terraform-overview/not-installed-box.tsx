import { Renderer } from "@freelensapp/extensions";
import { INSTALL_DOCS_URL, RELEASE_MANIFEST_URL, TERRAFORM_API_VERSION } from "../../../common/terraform-constants";
import styles from "./terraform-overview.module.scss";

import type { ControllerStatus } from "../../k8s/controller-detect";

const {
  Component: { Button, Notifications },
} = Renderer;

const installCommand = `kubectl apply -f ${RELEASE_MANIFEST_URL}`;

async function copyInstallCommand() {
  try {
    await navigator.clipboard.writeText(installCommand);
    Notifications.ok("Install command copied to clipboard");
  } catch (err) {
    Notifications.error(`Copy failed: ${err}`);
  }
}

export interface NotInstalledBoxProps {
  status?: ControllerStatus;
  onRedetect: () => void;
}

export const NotInstalledBox = ({ status, onRedetect }: NotInstalledBoxProps) => (
  <div className={styles.installBox}>
    <strong>
      {status?.error ? "Cannot determine controller status." : "tofu-controller is not installed on this cluster."}
    </strong>
    {status?.error ? (
      <p>
        Permission error while detecting the controller:
        <br />
        <code>{status.error}</code>
      </p>
    ) : (
      <>
        <p>
          The <code>Terraform</code> CRD ({TERRAFORM_API_VERSION}) was not found. Apply the upstream release manifest:
        </p>
        <pre>{installCommand}</pre>
      </>
    )}
    <div className={styles.actions}>
      <Button label="Re-detect" primary onClick={onRedetect} />
      {!status?.error ? (
        <>
          <Button label="Copy install command" onClick={copyInstallCommand} />
          <Button
            label="Open install docs"
            onClick={() => window.open(INSTALL_DOCS_URL, "_blank", "noopener,noreferrer")}
          />
        </>
      ) : null}
    </div>
  </div>
);
