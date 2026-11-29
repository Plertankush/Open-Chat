import { z } from "zod";
import { normalizeStyle } from "@/lib/artifacts/style";
import { auth } from "@/lib/auth";
import type { ArtifactKind } from "@/components/chat/artifact";
import {
  deleteDocumentsByIdAfterTimestamp,
  getDocumentsById,
  labelDocumentVersion,
  saveDocument,
  updateDocumentContent,
  updateDocumentsMeta,
} from "@/lib/db/queries";
import { PlanwiseError } from "@/lib/errors";

/** The look of an artifact as it arrives: names and numbers only, small. `normalizeStyle` then makes it a complete, valid style. */
const styleSchema = z
  .record(z.string().max(30), z.union([z.string().max(40), z.number()]))
  .refine((style) => Object.keys(style).length <= 40, "Too many style fields");

const documentSchema = z.object({
  chatId: z.string().optional(),
  content: z.string(),
  isManualEdit: z.boolean().optional(),
  kind: z.enum(["text", "code", "image", "sheet"]),
  label: z.string().max(120).optional(),
  lockedSections: z.array(z.string().max(200)).max(100).optional(),
  prompt: z.string().max(4000).optional(),
  source: z.enum(["ai", "user", "restore"]).optional(),
  style: styleSchema.optional(),
  title: z.string(),
  typeId: z.string().max(60).optional(),
});

const metaSchema = z.object({
  labelVersion: z.object({ createdAt: z.string(), label: z.string().max(120) }).optional(),
  lockedSections: z.array(z.string().max(200)).max(100).optional(),
  style: styleSchema.optional(),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id) {
    return new PlanwiseError(
      "bad_request:api",
      "Parameter id is missing"
    ).toResponse();
  }

  const session = await auth();

  if (!session?.user) {
    return new PlanwiseError("unauthorized:document").toResponse();
  }

  const documents = await getDocumentsById({ id });

  const [document] = documents;

  if (!document) {
    return new PlanwiseError("not_found:document").toResponse();
  }

  if (document.userId !== session.user.id) {
    return new PlanwiseError("forbidden:document").toResponse();
  }

  return Response.json(documents, { status: 200 });
}

export async function POST(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id) {
    return new PlanwiseError(
      "bad_request:api",
      "Parameter id is required."
    ).toResponse();
  }

  const session = await auth();

  if (!session?.user) {
    return new PlanwiseError("not_found:document").toResponse();
  }

  let content: string;
  let title: string;
  let kind: ArtifactKind;
  let isManualEdit: boolean | undefined;
  let chatId: string | undefined;
  let meta: z.infer<typeof documentSchema>;

  try {
    meta = documentSchema.parse(await request.json());
    ({ chatId, content, isManualEdit, kind, title } = meta);
  } catch {
    return new PlanwiseError(
      "bad_request:api",
      "Invalid request body."
    ).toResponse();
  }

  const documents = await getDocumentsById({ id });

  if (documents.length > 0) {
    const [doc] = documents;

    if (doc.userId !== session.user.id) {
      return new PlanwiseError("forbidden:document").toResponse();
    }
  }

  if (isManualEdit && documents.length > 0) {
    const result = await updateDocumentContent({ content, id });
    return Response.json(result, { status: 200 });
  }

  const document = await saveDocument({
    chatId,
    content,
    id,
    kind,
    meta: { label: meta.label, lockedSections: meta.lockedSections, prompt: meta.prompt, source: meta.source, style: meta.style && normalizeStyle(meta.style), typeId: meta.typeId },
    title,
    userId: session.user.id,
  });

  return Response.json(document, { status: 200 });
}

/** Changes what belongs to the whole artifact (its look, its locked sections) or names one version. No new version is made. */
export async function PATCH(request: Request) {
  const id = new URL(request.url).searchParams.get("id");
  if (!id) {
    return new PlanwiseError("bad_request:api", "Parameter id is required.").toResponse();
  }
  const session = await auth();
  if (!session?.user) {
    return new PlanwiseError("unauthorized:document").toResponse();
  }
  const [document] = await getDocumentsById({ id });
  if (!document) {
    return new PlanwiseError("not_found:document").toResponse();
  }
  if (document.userId !== session.user.id) {
    return new PlanwiseError("forbidden:document").toResponse();
  }

  const parsed = metaSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return new PlanwiseError("bad_request:api", "Invalid request body.").toResponse();
  }
  const { labelVersion, lockedSections, style } = parsed.data;
  if (labelVersion) {
    await labelDocumentVersion({ createdAt: labelVersion.createdAt, id, label: labelVersion.label });
  }
  await updateDocumentsMeta({ id, lockedSections, style: style && normalizeStyle(style) });
  return Response.json({ ok: true }, { status: 200 });
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  const timestamp = searchParams.get("timestamp");

  if (!id) {
    return new PlanwiseError(
      "bad_request:api",
      "Parameter id is required."
    ).toResponse();
  }

  if (!timestamp) {
    return new PlanwiseError(
      "bad_request:api",
      "Parameter timestamp is required."
    ).toResponse();
  }

  const session = await auth();

  if (!session?.user) {
    return new PlanwiseError("unauthorized:document").toResponse();
  }

  const documents = await getDocumentsById({ id });

  const [document] = documents;

  if (document.userId !== session.user.id) {
    return new PlanwiseError("forbidden:document").toResponse();
  }

  const parsedTimestamp = new Date(timestamp);

  if (Number.isNaN(parsedTimestamp.getTime())) {
    return new PlanwiseError(
      "bad_request:api",
      "Invalid timestamp."
    ).toResponse();
  }

  const documentsDeleted = await deleteDocumentsByIdAfterTimestamp({
    id,
    timestamp: parsedTimestamp,
  });

  return Response.json(documentsDeleted, { status: 200 });
}
