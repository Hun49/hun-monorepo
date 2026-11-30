import {
  createItemSchema,
  type Item,
  listItemsResponseSchema,
  meResponseSchema,
} from "@repo/shared";
import {
  Alert,
  Button,
  Card,
  CardHeader,
  CardTitle,
  EmptyState,
  Field,
  Input,
  Spinner,
} from "@repo/ui";
import { useForm } from "@tanstack/react-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import {
  createSortedRowModel,
  createTableHook,
  flexRender,
  rowSortingFeature,
  tableFeatures,
} from "@tanstack/react-table";
import { Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { api } from "../../lib/api.js";
import { signOut } from "../../lib/auth-client.js";
import { useAppSession } from "../auth/SessionProvider.js";

const { useAppTable, createAppColumnHelper } = createTableHook({
  features: tableFeatures({
    rowSortingFeature,
    sortedRowModel: createSortedRowModel(),
  }),
});

const columnHelper = createAppColumnHelper<Item>();

function ActionsHeader() {
  return <span className="sr-only">Actions</span>;
}

function buildItemColumns({
  isDeleting,
  onDelete,
}: {
  isDeleting: boolean;
  onDelete: (id: string) => void;
}) {
  return columnHelper.columns([
    columnHelper.accessor("title", {
      header: "Title",
      cell: (info) => <span className="font-medium text-foreground">{info.getValue()}</span>,
    }),
    columnHelper.accessor("note", {
      header: "Note",
      cell: (info) => <span className="text-muted-foreground">{info.getValue() || "—"}</span>,
    }),
    columnHelper.display({
      id: "actions",
      header: ActionsHeader,
      cell: ({ row }) => (
        <div className="flex justify-end">
          <Button
            aria-label={`Delete ${row.original.title}`}
            disabled={isDeleting}
            onClick={() => onDelete(row.original.id)}
            size="icon"
            variant="ghost"
          >
            <Trash2 aria-hidden="true" className="text-destructive" size={16} />
          </Button>
        </div>
      ),
    }),
  ]);
}

async function fetchMe() {
  const response = await api.api.me.$get();
  if (!response.ok) throw new Error(`Profile request failed: ${response.status}`);
  return meResponseSchema.parse(await response.json());
}

async function fetchItems() {
  const response = await api.api.items.$get({ query: {} });
  if (!response.ok) throw new Error(`Items request failed: ${response.status}`);
  return listItemsResponseSchema.parse(await response.json());
}

export function ItemsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: session } = useAppSession();
  const [actionError, setActionError] = useState<string | null>(null);
  const [titleError, setTitleError] = useState<string | undefined>(undefined);

  const meQuery = useQuery({ queryKey: ["me"], queryFn: fetchMe });
  const itemsQuery = useQuery({ queryKey: ["items"], queryFn: fetchItems });

  const createMutation = useMutation({
    mutationFn: async (input: { title: string; note: string }) => {
      const response = await api.api.items.$post({ json: input });
      if (!response.ok) throw new Error(`Could not save item (${response.status})`);
      return response.json();
    },
    onSuccess: async () => {
      setActionError(null);
      await queryClient.invalidateQueries({ queryKey: ["items"] });
    },
    onError: (error) => {
      setActionError(error instanceof Error ? error.message : "Could not save item.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await api.api.items[":id"].$delete({ param: { id } });
      if (!response.ok) throw new Error(`Could not delete item (${response.status})`);
      return response.json();
    },
    onSuccess: async () => {
      setActionError(null);
      await queryClient.invalidateQueries({ queryKey: ["items"] });
    },
    onError: (error) => {
      setActionError(error instanceof Error ? error.message : "Could not delete item.");
    },
  });

  const { mutateAsync: deleteItem, isPending: isDeleting } = deleteMutation;

  const columns = useMemo(
    () =>
      buildItemColumns({
        isDeleting,
        onDelete: (id) => {
          void deleteItem(id);
        },
      }),
    [deleteItem, isDeleting],
  );

  const table = useAppTable({
    data: itemsQuery.data?.data ?? [],
    columns,
  });

  const form = useForm({
    defaultValues: { title: "", note: "" },
    onSubmit: async ({ value }) => {
      setTitleError(undefined);
      const parsed = createItemSchema.safeParse(value);
      if (!parsed.success) {
        setTitleError(parsed.error.issues[0]?.message ?? "Invalid item");
        return;
      }
      await createMutation.mutateAsync(parsed.data);
      form.reset();
    },
  });

  async function onSignOut() {
    await signOut();
    queryClient.clear();
    await navigate({ to: "/sign-in" });
  }

  const rows = table.getRowModel().rows;

  return (
    <main className="mx-auto max-w-2xl space-y-6 px-6 py-16">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">My Workspace</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Signed in as {meQuery.data?.user.email ?? session?.user.email}
          </p>
        </div>
        <Button onClick={onSignOut} variant="secondary">
          Sign out
        </Button>
      </div>

      {actionError ? <Alert variant="destructive">{actionError}</Alert> : null}

      <Card>
        <CardHeader>
          <CardTitle>Add item</CardTitle>
        </CardHeader>
        <form
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            void form.handleSubmit();
          }}
        >
          <form.Field name="title">
            {(field) => (
              <Field error={titleError} htmlFor="item-title" label="Title">
                <Input
                  aria-invalid={titleError !== undefined}
                  id="item-title"
                  onBlur={field.handleBlur}
                  onChange={(event) => field.handleChange(event.target.value)}
                  required
                  value={field.state.value}
                />
              </Field>
            )}
          </form.Field>
          <form.Field name="note">
            {(field) => (
              <Field htmlFor="item-note" label="Note">
                <Input
                  id="item-note"
                  onBlur={field.handleBlur}
                  onChange={(event) => field.handleChange(event.target.value)}
                  value={field.state.value}
                />
              </Field>
            )}
          </form.Field>
          <form.Subscribe selector={(state) => state.isSubmitting}>
            {(isSubmitting) => (
              <Button disabled={isSubmitting || createMutation.isPending} type="submit">
                {isSubmitting || createMutation.isPending ? "Saving…" : "Save item"}
              </Button>
            )}
          </form.Subscribe>
        </form>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>My items</CardTitle>
        </CardHeader>
        {itemsQuery.isPending ? <Spinner /> : null}
        {itemsQuery.isError ? <Alert variant="destructive">Could not load items.</Alert> : null}
        {itemsQuery.data && rows.length === 0 ? (
          <EmptyState
            description="Items you create are scoped strictly to your account."
            title="No items yet"
          />
        ) : null}
        {rows.length > 0 ? (
          <table.AppTable>
            <table className="w-full text-sm">
              <thead>
                {table.getHeaderGroups().map((headerGroup) => (
                  <tr
                    className="border-b border-border text-left text-muted-foreground"
                    key={headerGroup.id}
                  >
                    {headerGroup.headers.map((header) => (
                      <th className="py-2 font-medium" key={header.id}>
                        {header.isPlaceholder
                          ? null
                          : flexRender(header.column.columnDef.header, header.getContext())}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((row) => (
                  <tr key={row.id}>
                    {row.getAllCells().map((cell) => (
                      <td className="py-3" key={cell.id}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </table.AppTable>
        ) : null}
      </Card>
    </main>
  );
}
