import { healthResponseSchema } from "@repo/shared";
import { Card, Spinner } from "@repo/ui";
import { useQuery } from "@tanstack/react-query";
import { api } from "../../lib/api.js";

async function fetchHealth() {
  const response = await api.api.health.$get();
  if (!response.ok) throw new Error(`Health check failed: ${response.status}`);
  return healthResponseSchema.parse(await response.json());
}

export function HealthCard() {
  const { data, isPending, isError } = useQuery({ queryKey: ["health"], queryFn: fetchHealth });

  return (
    <Card>
      <h2 className="text-lg font-semibold">API status</h2>
      {isPending ? <Spinner /> : null}
      {isError ? <p className="mt-2 text-rose-400">Could not reach the API.</p> : null}
      {data ? (
        <dl className="mt-3 space-y-1 text-sm text-slate-300">
          <div className="flex justify-between">
            <dt>Status</dt>
            <dd className="font-mono text-emerald-400">{data.status}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Database</dt>
            <dd className="font-mono">{data.db ? "connected" : "unavailable"}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Request ID</dt>
            <dd className="font-mono text-xs text-slate-500">{data.requestId}</dd>
          </div>
        </dl>
      ) : null}
    </Card>
  );
}
