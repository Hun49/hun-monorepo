import { listUsersResponseSchema } from "@repo/shared";
import { Button, Card, Spinner } from "@repo/ui";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { api } from "../../lib/api.js";
import { signOut } from "../../lib/auth-client.js";
import { useAppSession } from "../auth/SessionProvider.js";

async function fetchUsers() {
  const response = await api.api.users.$get({ query: {} });
  if (!response.ok) throw new Error(`Users request failed: ${response.status}`);
  return listUsersResponseSchema.parse(await response.json());
}

export function UsersPage() {
  const navigate = useNavigate();
  const { data: session } = useAppSession();
  const { data, isPending, isError } = useQuery({ queryKey: ["users"], queryFn: fetchUsers });

  async function onSignOut() {
    await signOut();
    await navigate("/sign-in");
  }

  return (
    <main className="mx-auto max-w-2xl space-y-6 px-6 py-16">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Users</h1>
          <p className="mt-1 text-sm text-slate-400">Signed in as {session?.user.email}</p>
        </div>
        <Button onClick={onSignOut} variant="secondary">
          Sign out
        </Button>
      </div>
      <Card>
        {isPending ? <Spinner /> : null}
        {isError ? <p className="text-rose-400">Could not load users.</p> : null}
        <ul className="divide-y divide-slate-800">
          {data?.data.map((user) => (
            <li className="flex justify-between py-3 text-sm" key={user.id}>
              <span>{user.name}</span>
              <span className="text-slate-400">{user.email}</span>
            </li>
          ))}
        </ul>
      </Card>
    </main>
  );
}
