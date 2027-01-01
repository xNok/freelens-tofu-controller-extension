import { TERRAFORM_GROUP, TERRAFORM_KIND } from "../../../common/terraform-constants";

interface EventLike {
  involvedObject?: { apiVersion?: string; kind?: string };
  lastTimestamp?: string;
  metadata: { creationTimestamp?: string };
}

export function eventTimestamp(event: EventLike): string | undefined {
  return event.lastTimestamp ?? event.metadata.creationTimestamp;
}

/**
 * The most recent events about Terraform resources, newest first.
 *
 * Performance Optimization: Use Schwartzian transform to extract event timestamps
 * in a single O(N) map pass prior to sorting by numeric timestamp. This reduces Date
 * object instantiations and date-parsing calls from O(N log N) to O(N).
 */
export function selectRecentTerraformEvents<E extends EventLike>(events: E[], limit = 25): E[] {
  const decorated = events
    .filter(
      (e) =>
        (e.involvedObject?.apiVersion ?? "").startsWith(`${TERRAFORM_GROUP}/`) ||
        e.involvedObject?.kind === TERRAFORM_KIND,
    )
    .map((event) => {
      const ts = eventTimestamp(event);
      return { event, time: ts ? new Date(ts).getTime() : 0 };
    });
  decorated.sort((a, b) => b.time - a.time);
  return decorated.slice(0, limit).map((d) => d.event);
}
