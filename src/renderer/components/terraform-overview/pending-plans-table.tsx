import { Terraform } from "../../k8s/terraform/terraform-v1alpha2";
import { ReadyBadge } from "../ready-badge";
import styles from "./terraform-overview.module.scss";

export const PendingPlansTable = ({ items }: { items: Terraform[] }) => (
  <div className={styles.section}>
    <h2>Pending plans</h2>
    <table className={styles.table}>
      <thead>
        <tr>
          <th>Name</th>
          <th>Namespace</th>
          <th>Plan ID</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        {items.map((t) => (
          <tr key={t.getId()}>
            <td>{t.getName()}</td>
            <td>{t.getNs()}</td>
            <td>{Terraform.getPendingPlan(t)}</td>
            <td>
              <ReadyBadge object={t} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
