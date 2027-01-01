import { Renderer } from "@freelensapp/extensions";
import { Terraform } from "../../k8s/terraform/terraform-v1alpha2";
import styles from "./terraform-overview.module.scss";

import type { Buckets } from "./bucket";

const {
  Component: { PieChart },
  Navigation: { navigate },
} = Renderer;

const COLORS = {
  ready: "#43a047",
  notReady: "#ce3933",
  inProgress: "#FF6600",
  suspended: "#3d90ce",
  unknown: "#9e9e9e",
} as const;

function chartData(b: Buckets): Renderer.Component.PieChartData {
  // chart.js types aren't installed; cast through unknown to satisfy strict TS while keeping runtime shape.
  return {
    labels: [
      `Ready: ${b.ready}`,
      `Not Ready: ${b.notReady}`,
      `In Progress: ${b.inProgress}`,
      `Suspended: ${b.suspended}`,
      `Unknown: ${b.unknown}`,
    ],
    datasets: [
      {
        data: [b.ready, b.notReady, b.inProgress, b.suspended, b.unknown],
        backgroundColor: [COLORS.ready, COLORS.notReady, COLORS.inProgress, COLORS.suspended, COLORS.unknown],
        tooltipLabels: [
          (p: string) => `Ready: ${p}`,
          (p: string) => `Not Ready: ${p}`,
          (p: string) => `In Progress: ${p}`,
          (p: string) => `Suspended: ${p}`,
          (p: string) => `Unknown: ${p}`,
        ],
      },
    ],
  } as unknown as Renderer.Component.PieChartData;
}

const StatCard = ({
  title,
  value,
  color,
  caption,
}: {
  title: string;
  value: number;
  color: string;
  caption: string;
}) => (
  <div className={styles.chartCard}>
    <div className={styles.chartTitle}>{title}</div>
    <div className={styles.statValue} style={{ color }}>
      {value}
    </div>
    <div className={styles.secondaryText}>{caption}</div>
  </div>
);

export interface SummaryChartsProps {
  buckets: Buckets;
  terraformsUrl: string;
}

export const SummaryCharts = ({ buckets: b, terraformsUrl }: SummaryChartsProps) => (
  <div className={styles.statuses}>
    <div className={styles.chartCard}>
      <div className={styles.chartTitle}>
        <a
          href={terraformsUrl}
          onClick={(e) => {
            e.preventDefault();
            navigate(terraformsUrl);
          }}
        >
          {Terraform.crd.title} ({b.total})
        </a>
      </div>
      <div className={styles.chartWrapper}>
        {b.total > 0 ? (
          <PieChart data={chartData(b)} />
        ) : (
          <p className={styles.secondaryText}>No Terraform resources yet.</p>
        )}
      </div>
    </div>
    <StatCard
      title="Pending plans"
      value={b.pendingPlans.length}
      color={COLORS.inProgress}
      caption="awaiting approval"
    />
    <StatCard title="State locks" value={b.lockedItems.length} color={COLORS.notReady} caption="currently held" />
  </div>
);
