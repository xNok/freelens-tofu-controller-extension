// The K8s API surfaces failures as stringly-typed errors, so match on the message.
export function isForbidden(err: unknown): boolean {
  const msg = String(err ?? "").toLowerCase();
  return msg.includes("forbidden") || msg.includes("unauthorized") || msg.includes("status code 403");
}
