import { z } from "zod";
import { auth } from "@/lib/auth";
import { branchChatAtMessage, getChatById } from "@/lib/db/queries";
import { PlanwiseError } from "@/lib/errors";

const branchSchema = z.object({ chatId: z.string(), messageId: z.string() });

/** Starts a new chat from a reply: a copy of the chat up to and including that message. */
export async function POST(request: Request) {
  const parsed = branchSchema.safeParse(await request.json());

  if (!parsed.success) {
    return new PlanwiseError("bad_request:api").toResponse();
  }

  const { chatId, messageId } = parsed.data;
  const session = await auth();
  const chat = await getChatById({ id: chatId });

  if (!chat) {
    return new PlanwiseError("not_found:chat").toResponse();
  }

  if (chat.userId !== session.user.id) {
    return new PlanwiseError("forbidden:chat").toResponse();
  }

  const branch = await branchChatAtMessage({ chatId, messageId });

  return Response.json(branch, { status: 201 });
}
