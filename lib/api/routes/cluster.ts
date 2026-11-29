import { z } from "zod";
import { auth } from "@/lib/auth";
import {
  deleteClusterById,
  getChatsByClusterId,
  getClusterById,
  getClusterSummary,
  updateClusterById,
} from "@/lib/db/cluster-queries";
import { PlanwiseError } from "@/lib/errors";

const updateSchema = z.object({
  facts: z
    .record(z.string().trim().min(1).max(40), z.string().trim().max(300))
    .refine((facts) => Object.keys(facts).length <= 20, "Too many facts")
    .optional(),
  files: z
    .array(
      z.object({
        id: z.string(),
        name: z.string().min(1).max(200),
        size: z.number().int().nonnegative(),
      })
    )
    .optional(),
  id: z.string(),
  instructions: z.string().max(4000).optional(),
  memory: z.array(z.string().trim().min(1).max(300)).max(50).optional(),
  name: z.string().trim().min(1).max(80).optional(),
});

/** Finds a cluster and checks it belongs to the signed-in person. */
async function findOwnCluster(id: string | null) {
  if (!id) {
    return { error: new PlanwiseError("bad_request:api") };
  }

  const session = await auth();
  const cluster = await getClusterById({ id });

  if (!cluster) {
    return { error: new PlanwiseError("not_found:cluster") };
  }

  if (cluster.userId !== session.user.id) {
    return { error: new PlanwiseError("forbidden:cluster") };
  }

  return { cluster };
}

/** One cluster with the chats inside it. */
export async function GET(request: Request) {
  const { cluster, error } = await findOwnCluster(
    new URL(request.url).searchParams.get("id")
  );

  if (!cluster) {
    return error.toResponse();
  }

  const chats = await getChatsByClusterId({ clusterId: cluster.id });
  const summary = await getClusterSummary({ id: cluster.id });

  return Response.json({ chats, cluster: summary }, { status: 200 });
}

/** Changes the name, instructions, memory notes, project facts or files of a cluster. Only the fields in the body change. */
export async function PATCH(request: Request) {
  const parsed = updateSchema.safeParse(await request.json());

  if (!parsed.success) {
    return new PlanwiseError("bad_request:api").toResponse();
  }

  const { id, ...changes } = parsed.data;
  const { cluster, error } = await findOwnCluster(id);

  if (!cluster) {
    return error.toResponse();
  }

  const updated = await updateClusterById({ changes, id });

  return Response.json(updated, { status: 200 });
}

export async function DELETE(request: Request) {
  const { cluster, error } = await findOwnCluster(
    new URL(request.url).searchParams.get("id")
  );

  if (!cluster) {
    return error.toResponse();
  }

  await deleteClusterById({ id: cluster.id });

  return Response.json({ deleted: true }, { status: 200 });
}
