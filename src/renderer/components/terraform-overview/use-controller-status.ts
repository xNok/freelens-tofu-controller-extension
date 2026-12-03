import { Common, Renderer } from "@freelensapp/extensions";
import { useCallback, useEffect, useRef, useState } from "react";
import { type ControllerStatus, detectController } from "../../k8s/controller-detect";
import { Terraform } from "../../k8s/terraform/terraform-v1alpha2";

const {
  K8sApi: { eventStore },
} = Renderer;

const POLL_INTERVAL_MS = 30_000;

/**
 * Detect the controller in `namespace`, load the Terraform and event stores when the CRD is installed, and repeat
 * every 30 seconds.
 */
export function useControllerStatus(namespace: string, extensionName: string) {
  const [status, setStatus] = useState<ControllerStatus | undefined>(undefined);
  const [detecting, setDetecting] = useState(true);

  // Bumped on every effect run and cleanup, so a refresh started for a previous
  // namespace (or before unmount) can tell its results are stale and drop them.
  const generationRef = useRef(0);
  // Generation of the refresh currently in flight, so a slow refresh isn't
  // stacked with polls from the same generation.
  const inFlightRef = useRef<number | undefined>(undefined);

  const refresh = useCallback(async () => {
    const generation = generationRef.current;
    if (inFlightRef.current === generation) return;
    inFlightRef.current = generation;
    const isCurrent = () => generationRef.current === generation;
    try {
      setDetecting(true);
      const s = await detectController(namespace);
      if (!isCurrent()) return;
      setStatus(s);
      if (s.crdInstalled) {
        // Performance Optimization: Load both the Terraform store and the cluster eventStore
        // concurrently using Promise.allSettled. Because both stores issue independent K8s API
        // requests, running them in parallel reduces store loading latency from T1 + T2 to max(T1, T2)
        // (~50% reduction in network round-trip delay) during initial mount and polling intervals.
        const [tfResult, eventResult] = await Promise.allSettled([
          Terraform.getStore<Terraform>().loadAll(),
          eventStore.loadAll(),
        ]);
        if (tfResult.status === "rejected") {
          Common.logger.warn(`[${extensionName}] terraform store load: ${tfResult.reason}`);
        }
        if (eventResult.status === "rejected") {
          Common.logger.warn(`[${extensionName}] event store load: ${eventResult.reason}`);
        }
      }
      if (isCurrent()) setDetecting(false);
    } finally {
      if (inFlightRef.current === generation) inFlightRef.current = undefined;
    }
  }, [namespace, extensionName]);

  useEffect(() => {
    generationRef.current += 1;
    void refresh();
    const id = setInterval(() => void refresh(), POLL_INTERVAL_MS);
    return () => {
      generationRef.current += 1;
      clearInterval(id);
    };
  }, [refresh]);

  return { status, detecting, refresh };
}
