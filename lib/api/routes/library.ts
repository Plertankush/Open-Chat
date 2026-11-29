import { z } from "zod";
import { auth } from "@/lib/auth";
import {
  deleteLibraryItemById,
  getLibraryItemById,
  getLibraryItemsByUserId,
  saveLibraryItem,
  updateLibraryItemById,
} from "@/lib/db/library-queries";
import { PlanwiseError } from "@/lib/errors";

const createSchema = z.object({
  mimeType: z.string().max(100),
  name: z.string().trim().min(1).max(255),
  size: z.number().int().nonnegative(),
  thumbnail: z.string().max(60_000).nullable(),
});

/** Lists what the signed-in person saved in the Library, newest first. */
export async function GET() {
  const session = await auth();
  const items = await getLibraryItemsByUserId({ userId: session.user.id });

  return Response.json(items, { status: 200 });
}

export async function POST(request: Request) {
  const parsed = createSchema.safeParse(await request.json());

  if (!parsed.success) {
    return new PlanwiseError("bad_request:api").toResponse();
  }

  const session = await auth();
  const item = await saveLibraryItem({
    ...parsed.data,
    userId: session.user.id,
  });

  return Response.json(item, { status: 201 });
}

const updateSchema = z.object({
  id: z.string(),
  name: z.string().trim().min(1).max(255).optional(),
  opened: z.boolean().optional(),
});

/** Renames a file or marks it as opened. Only the owner can change it. */
export async function PATCH(request: Request) {
  const parsed = updateSchema.safeParse(await request.json());

  if (!parsed.success) {
    return new PlanwiseError("bad_request:api").toResponse();
  }

  const session = await auth();
  const item = await getLibraryItemById({ id: parsed.data.id });

  if (!item) {
    return new PlanwiseError("not_found:library").toResponse();
  }

  if (item.userId !== session.user.id) {
    return new PlanwiseError("forbidden:library").toResponse();
  }

  const updated = await updateLibraryItemById(parsed.data);

  return Response.json(updated, { status: 200 });
}

export async function DELETE(request: Request) {
  const id = new URL(request.url).searchParams.get("id");

  if (!id) {
    return new PlanwiseError("bad_request:api").toResponse();
  }

  const session = await auth();
  const item = await getLibraryItemById({ id });

  if (!item) {
    return new PlanwiseError("not_found:library").toResponse();
  }

  if (item.userId !== session.user.id) {
    return new PlanwiseError("forbidden:library").toResponse();
  }

  await deleteLibraryItemById({ id });

  return Response.json({ deleted: true }, { status: 200 });
}
