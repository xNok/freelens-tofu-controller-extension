import { Renderer } from "@freelensapp/extensions";
import * as MobxReact from "mobx-react";
import { TerraformPreferencesStore } from "../../common/store";
import { bucket } from "../components/terraform-overview/bucket";
import { ControllerStatusBox } from "../components/terraform-overview/controller-status-box";
import { FailedResourcesTable } from "../components/terraform-overview/failed-resources-table";
import { NotInstalledBox } from "../components/terraform-overview/not-installed-box";
import { PendingPlansTable } from "../components/terraform-overview/pending-plans-table";
import { selectRecentTerraformEvents } from "../components/terraform-overview/recent-events";
import { RecentEventsTable } from "../components/terraform-overview/recent-events-table";
import { SummaryCharts } from "../components/terraform-overview/summary-charts";
import styles from "../components/terraform-overview/terraform-overview.module.scss";
import { useControllerStatus } from "../components/terraform-overview/use-controller-status";
import { Terraform } from "../k8s/terraform/terraform-v1alpha2";
import { PAGE_IDS, pageUrl } from "../navigation";

const { observer } = MobxReact;
const {
  Component: { Button, NamespaceSelectFilter, Spinner, TabLayout },
  K8sApi: { eventStore },
  Navigation: { navigate },
} = Renderer;

// The host registers the CRD's API once the cluster frame has loaded the CRDs; until then getStore() throws.
function terraformItems(): Terraform[] {
  try {
    return Terraform.getStore<Terraform>().contextItems;
  } catch {
    return [];
  }
}

export interface TerraformOverviewPageProps {
  extension: Renderer.LensExtension;
}

export const TerraformOverviewPage = observer(({ extension }: TerraformOverviewPageProps) => {
  const preferences = TerraformPreferencesStore.getInstanceOrCreate<TerraformPreferencesStore>();
  const namespace = preferences.controllerNamespace;
  const { status, detecting, refresh } = useControllerStatus(namespace, extension.name);

  const renderInstalled = (controllerStatus: NonNullable<typeof status>) => {
    // The stores are read here, inside the observer, so the page follows their updates.
    const b = bucket(terraformItems());
    const events = selectRecentTerraformEvents(eventStore.contextItems);
    const terraformsUrl = pageUrl(extension, PAGE_IDS.terraforms);

    return (
      <>
        <ControllerStatusBox status={controllerStatus} namespace={namespace} />
        <SummaryCharts buckets={b} terraformsUrl={terraformsUrl} />

        <div className={`${styles.actions} ${styles.pageActions}`}>
          <Button label="Open Terraforms" primary onClick={() => navigate(terraformsUrl)} />
          <Button label="New Terraform" onClick={() => navigate(pageUrl(extension, PAGE_IDS.newTerraform))} />
          <Button label="Refresh" plain onClick={refresh} />
        </div>

        {b.pendingPlans.length > 0 ? <PendingPlansTable items={b.pendingPlans} /> : null}
        {b.failedItems.length > 0 ? <FailedResourcesTable items={b.failedItems} /> : null}
        {events.length > 0 ? <RecentEventsTable events={events} /> : null}
      </>
    );
  };

  return (
    <TabLayout>
      <div className={styles.page}>
        <header className={styles.header}>
          <h1>Tofu Controller — Overview</h1>
          <div className={styles.filter}>
            <NamespaceSelectFilter id="tofu-overview-ns-filter" />
          </div>
        </header>

        {detecting && !status ? (
          <div className={styles.statusRow}>
            <Spinner /> <span>Detecting…</span>
          </div>
        ) : status?.crdInstalled ? (
          renderInstalled(status)
        ) : (
          <NotInstalledBox status={status} onRedetect={refresh} />
        )}
      </div>
    </TabLayout>
  );
});
