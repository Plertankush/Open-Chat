import { z } from "zod";
import { auth } from "@/lib/auth";
import { createCluster, getClustersByUserId } from "@/lib/db/cluster-queries";
import { PlanwiseError } from "@/lib/errors";

const createSchema = z.object({
  name: z.string().trim().min(1).max(80).optional(),
});

/** Lists the signed-in person's clusters, newest first, each with its chat count. */
export async function GET() {
  const session = await auth();
  const clusters = await getClustersByUserId({ userId: session.user.id });

  return Response.json(clusters, { status: 200 });
}

/** Creates a cluster at once. Without a name it is called "Untitled cluster". */
export async function POST(request: Request) {
  const parsed = createSchema.safeParse(await request.json().catch(() => ({})));

  if (!parsed.success) {
    return new PlanwiseError("bad_request:api").toResponse();
  }

  const session = await auth();
  const cluster = await createCluster({
    name: parsed.data.name,
    userId: session.user.id,
  });

  return Response.json(cluster, { status: 201 });
}
