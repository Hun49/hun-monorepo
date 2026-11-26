import { listUsersResponseSchema, type User } from "@repo/shared";
import { Button, Card, Spinner } from "@repo/ui";
import { useQuery } from "@tanstack/react-query";
import {
  getCoreRowModel,
  legacyCreateColumnHelper,
  useLegacyTable,
  type LegacyColumnDef,
} from "@tanstack/react-table/legacy";
import { flexRender } from "@tanstack/react-table/flex-render";
import { useNavigate } from "@tanstack/react-router";
import { api } from "../../lib/api.js";
import { signOut } from "../../lib/auth-client.js";
import { useAppSession } from "../auth/SessionProvider.js";

const columnHelper = legacyCreateColumnHelper<User>();
// TanStack Table v9's legacy adapter is invariant in the accessor value type.
const columns = [
  columnHelper.accessor("name", { header: "Name" }),
  columnHelper.accessor("email", { header: "Email" }),
] as unknown as LegacyColumnDef<User>[];

async function fetchUsers() {
  const response = await api.api.users.$get({ query: {} });
  if (!response.ok) throw new Error(`Users request failed: ${response.status}`);
  return listUsersResponseSchema.parse(await response.json());
}

export function UsersPage() {
  const navigate = useNavigate();
  const { data: session } = useAppSession();
  const { data, isPending, isError } = useQuery({ queryKey: ["users"], queryFn: fetchUsers });
  const table = useLegacyTable({
    data: data?.data ?? [],
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  async function onSignOut() {
    await signOut();
    await navigate({ to: "/sign-in" });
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
        <table className="w-full text-sm">
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr className="text-left text-slate-400" key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th className="py-2" key={header.id}>
                    {flexRender(header.column.columnDef.header, header.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-slate-800">
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <td className="py-3" key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </main>
  );
}
