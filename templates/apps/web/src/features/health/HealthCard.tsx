import { healthResponseSchema } from "@repo/shared";
import { Alert, Badge, Card, CardHeader, CardTitle, Spinner } from "@repo/ui";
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
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle>API status</CardTitle>
        {data ? (
          <Badge variant={data.status === "ok" ? "success" : "warning"}>{data.status}</Badge>
        ) : null}
      </CardHeader>
      {isPending ? <Spinner /> : null}
      {isError ? <Alert variant="destructive">Could not reach the API.</Alert> : null}
      {data ? (
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Database</dt>
            <dd className="font-mono text-foreground">{data.db ? "connected" : "unavailable"}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Request ID</dt>
            <dd className="font-mono text-xs text-muted-foreground">{data.requestId}</dd>
          </div>
        </dl>
      ) : null}
    </Card>
  );
}
