import { Renderer } from "@freelensapp/extensions";
import { type ReactNode, useState } from "react";
import { TerraformPreferencesStore } from "../../common/store";
import { TERRAFORM_API_VERSION, TERRAFORM_KIND } from "../../common/terraform-constants";
import { Terraform, type TerraformSpec } from "../k8s/terraform/terraform-v1alpha2";
import { PAGE_IDS, pageUrl } from "../navigation";
import styles from "./terraform-new.module.scss";

const {
  Component: { Button, Checkbox, Input, Notifications, Select },
  Navigation: { navigate },
} = Renderer;

type SourceKind = "GitRepository" | "OCIRepository" | "Bucket";
const sourceKindOptions: { value: SourceKind; label: SourceKind }[] = [
  { value: "GitRepository", label: "GitRepository" },
  { value: "OCIRepository", label: "OCIRepository" },
  { value: "Bucket", label: "Bucket" },
];

const Field = ({ id, label, children }: { id: string; label: string; children: ReactNode }) => (
  <div className={styles.field}>
    <label htmlFor={id}>{label}</label>
    {children}
  </div>
);

export interface TerraformNewPageProps {
  extension: Renderer.LensExtension;
}

export const TerraformNewPage = ({ extension }: TerraformNewPageProps) => {
  const preferences = TerraformPreferencesStore.getInstanceOrCreate<TerraformPreferencesStore>();
  const [name, setName] = useState("");
  const [namespace, setNamespace] = useState(preferences.controllerNamespace);
  const [sourceKind, setSourceKind] = useState<SourceKind>("GitRepository");
  const [sourceName, setSourceName] = useState("");
  const [sourceNamespace, setSourceNamespace] = useState("");
  const [path, setPath] = useState("./");
  const [reconcileInterval, setReconcileInterval] = useState("1m");
  const [approvePlan, setApprovePlan] = useState("");
  const [planOnly, setPlanOnly] = useState(false);
  const [destroy, setDestroy] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    if (!name || !namespace || !sourceName || !reconcileInterval) {
      Notifications.error("Name, namespace, source name, and interval are required");
      return;
    }
    setSubmitting(true);
    try {
      const store = Terraform.getStore<Terraform>();
      const spec: TerraformSpec = {
        interval: reconcileInterval,
        path,
        sourceRef: {
          kind: sourceKind,
          name: sourceName,
          ...(sourceNamespace ? { namespace: sourceNamespace } : {}),
        },
        ...(approvePlan ? { approvePlan } : {}),
        ...(planOnly ? { planOnly: true } : {}),
        ...(destroy ? { destroy: true } : {}),
      };
      await store.create(
        { name, namespace },
        {
          apiVersion: TERRAFORM_API_VERSION,
          kind: TERRAFORM_KIND,
          spec,
        },
      );
      Notifications.ok(`Created Terraform ${namespace}/${name}`);
      // Navigating unmounts this page, so only reset `submitting` on failure.
      navigate(pageUrl(extension, PAGE_IDS.terraforms));
    } catch (err) {
      Notifications.error(`Create failed: ${err}`);
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.page}>
      <h1>New Terraform resource</h1>
      <p className={styles.hint}>
        Creates an <code>{TERRAFORM_KIND}</code> in <code>{TERRAFORM_API_VERSION}</code>. The source must already exist
        in the cluster.
      </p>

      <div className={styles.grid}>
        <Field id="tf-name" label="Name">
          <Input id="tf-name" value={name} onChange={setName} placeholder="my-stack" />
        </Field>
        <Field id="tf-namespace" label="Namespace">
          <Input id="tf-namespace" value={namespace} onChange={setNamespace} placeholder="flux-system" />
        </Field>
      </div>

      <div className={styles.grid}>
        <Field id="tf-source-kind" label="Source kind">
          <Select
            id="tf-source-kind"
            themeName="lens"
            options={sourceKindOptions}
            value={sourceKind}
            onChange={(opt) => setSourceKind(opt?.value ?? "GitRepository")}
          />
        </Field>
        <Field id="tf-source-name" label="Source name">
          <Input id="tf-source-name" value={sourceName} onChange={setSourceName} placeholder="my-repo" />
        </Field>
      </div>

      <div className={styles.grid}>
        <Field id="tf-source-ns" label="Source namespace">
          <Input
            id="tf-source-ns"
            value={sourceNamespace}
            onChange={setSourceNamespace}
            placeholder="(defaults to Terraform namespace)"
          />
        </Field>
        <Field id="tf-path" label="Path">
          <Input id="tf-path" value={path} onChange={setPath} placeholder="./" />
        </Field>
      </div>

      <div className={styles.grid}>
        <Field id="tf-interval" label="Interval">
          <Input id="tf-interval" value={reconcileInterval} onChange={setReconcileInterval} placeholder="1m" />
        </Field>
        <Field id="tf-approve" label="Approve plan">
          <Input
            id="tf-approve"
            value={approvePlan}
            onChange={setApprovePlan}
            placeholder="(empty) | auto | <plan-id>"
          />
        </Field>
      </div>

      <div className={styles.field}>
        <Checkbox label="Plan only (no apply)" value={planOnly} onChange={setPlanOnly} />
      </div>
      <div className={styles.field}>
        <Checkbox label="Destroy on reconcile" value={destroy} onChange={setDestroy} />
      </div>

      <div className={styles.actions}>
        <Button label="Create" primary disabled={submitting} onClick={submit} waiting={submitting} />
      </div>
    </div>
  );
};
