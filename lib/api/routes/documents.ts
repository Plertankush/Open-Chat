import { auth } from "@/lib/auth";
import { z } from "zod";
import {
  deleteAllDocumentsById,
  getDocumentById,
  getLatestDocumentsByUserId,
  renameDocumentsById,
} from "@/lib/db/queries";
import { PlanwiseError } from "@/lib/errors";

/** Lists the artifacts (newest version of each document) saved by the signed-in person. */
export async function GET() {
  const session = await auth();

  if (!session?.user) {
    return new PlanwiseError("unauthorized:document").toResponse();
  }

  const documents = await getLatestDocumentsByUserId({
    userId: session.user.id,
  });

  return Response.json(documents, { status: 200 });
}

const renameSchema = z.object({
  id: z.string(),
  title: z.string().trim().min(1).max(120),
});

/** Returns the artifact when it exists and belongs to the signed-in person, otherwise an error response. */
async function findOwnedDocument(id: string) {
  const session = await auth();

  if (!session?.user) {
    return { error: new PlanwiseError("unauthorized:document").toResponse() };
  }

  const document = await getDocumentById({ id });

  if (!document) {
    return { error: new PlanwiseError("not_found:document").toResponse() };
  }

  if (document.userId !== session.user.id) {
    return { error: new PlanwiseError("forbidden:document").toResponse() };
  }

  return { document };
}

/** Renames an artifact. */
export async function PATCH(request: Request) {
  const parsed = renameSchema.safeParse(await request.json());

  if (!parsed.success) {
    return new PlanwiseError("bad_request:api").toResponse();
  }

  const { error } = await findOwnedDocument(parsed.data.id);

  if (error) {
    return error;
  }

  await renameDocumentsById(parsed.data);

  return Response.json({ renamed: true }, { status: 200 });
}

/** Deletes an artifact with all its versions. */
export async function DELETE(request: Request) {
  const id = new URL(request.url).searchParams.get("id");

  if (!id) {
    return new PlanwiseError("bad_request:api").toResponse();
  }

  const { error } = await findOwnedDocument(id);

  if (error) {
    return error;
  }

  await deleteAllDocumentsById({ id });

  return Response.json({ deleted: true }, { status: 200 });
}
