import { Terraform } from "../../k8s/terraform/terraform-v1alpha2";
import styles from "./terraform-overview.module.scss";

export const FailedResourcesTable = ({ items }: { items: Terraform[] }) => (
  <div className={styles.section}>
    <h2>Failed resources</h2>
    <table className={styles.table}>
      <thead>
        <tr>
          <th>Name</th>
          <th>Namespace</th>
          <th>Message</th>
        </tr>
      </thead>
      <tbody>
        {items.map((t) => (
          <tr key={t.getId()}>
            <td>{t.getName()}</td>
            <td>{t.getNs()}</td>
            <td>{Terraform.getReadyMessage(t)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
