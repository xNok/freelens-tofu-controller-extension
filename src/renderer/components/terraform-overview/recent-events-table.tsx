import { Renderer } from "@freelensapp/extensions";
import { eventTimestamp } from "./recent-events";
import styles from "./terraform-overview.module.scss";

const {
  Component: { Badge },
} = Renderer;

export const RecentEventsTable = ({ events }: { events: Renderer.K8sApi.KubeEvent[] }) => (
  <div className={styles.section}>
    <h2>Recent events</h2>
    <table className={styles.table}>
      <thead>
        <tr>
          <th>Type</th>
          <th>Reason</th>
          <th>Object</th>
          <th>Message</th>
          <th>Age</th>
        </tr>
      </thead>
      <tbody>
        {events.map((e) => {
          const ts = eventTimestamp(e);
          const involved = e.involvedObject;
          return (
            <tr key={e.getId()}>
              <td>
                <Badge label={e.type ?? "—"} className={e.type === "Warning" ? "warning" : "info"} />
              </td>
              <td>{e.reason ?? "—"}</td>
              <td>{involved ? `${involved.kind}/${involved.name}` : "—"}</td>
              <td>{e.message ?? "—"}</td>
              <td title={ts}>{ts ? new Date(ts).toLocaleString() : "—"}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  </div>
);
