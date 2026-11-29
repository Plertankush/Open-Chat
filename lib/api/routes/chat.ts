import { createUIMessageStream, createUIMessageStreamResponse } from "ai";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { deriveChatTitle } from "@/lib/ai/generate-title";
import { buildMockReply, splitIntoStreamPieces } from "@/lib/ai/mock-reply";
import { getClusterById } from "@/lib/db/cluster-queries";
import {
  deleteChatById,
  deleteMessagesByChatIdAfterTimestamp,
  getChatById,
  getMessageById,
  saveChat,
  saveMessages,
  updateChatFlagsById,
  updateChatTitleById,
} from "@/lib/db/queries";
import { PlanwiseError } from "@/lib/errors";
import { generateUUID } from "@/lib/utils";
import { type PostRequestBody, postRequestBodySchema } from "./chat-schema";

const STREAM_DELAY_MS = 18;

const chatUpdateSchema = z.object({
  archived: z.boolean().optional(),
  /** A cluster id adds the chat to that cluster, `null` takes it out. */
  clusterId: z.string().nullable().optional(),
  id: z.string(),
  pinned: z.boolean().optional(),
  title: z.string().trim().min(1).max(120).optional(),
});

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function POST(request: Request) {
  let requestBody: PostRequestBody;

  try {
    requestBody = postRequestBodySchema.parse(await request.json());
  } catch {
    return new PlanwiseError("bad_request:api").toResponse();
  }

  const {
    artifactNotes,
    autoTitles,
    clusterId,
    id,
    memories,
    message,
    responseLanguage,
    responseLength,
    selectedVisibilityType,
    skills,
  } = requestBody;

  if (message?.role !== "user") {
    return new PlanwiseError("bad_request:api").toResponse();
  }

  const session = await auth();
  const userText = message.parts
    .flatMap((part) => (part.type === "text" ? [part.text] : []))
    .join(" ");

  const existingChat = await getChatById({ id });
  const chatClusterId = existingChat ? existingChat.clusterId : clusterId;
  const foundCluster = chatClusterId
    ? await getClusterById({ id: chatClusterId })
    : null;
  const cluster = foundCluster?.userId === session.user.id ? foundCluster : null;
  let newChatTitle: string | null = null;

  if (existingChat) {
    if (existingChat.userId !== session.user.id) {
      return new PlanwiseError("forbidden:chat").toResponse();
    }
  } else {
    newChatTitle = autoTitles === false ? "New chat" : deriveChatTitle(userText);
    await saveChat({
      clusterId: cluster?.id ?? null,
      id,
      title: newChatTitle,
      userId: session.user.id,
      visibility: selectedVisibilityType,
    });
  }

  // Regenerate resends a message that is already saved. Drop the old reply
  // after it and keep the original time so the order stays correct.
  const [existingMessage] = await getMessageById({ id: message.id });
  if (existingMessage) {
    await deleteMessagesByChatIdAfterTimestamp({
      chatId: id,
      timestamp: existingMessage.createdAt,
    });
  }

  await saveMessages({
    messages: [
      {
        attachments: [],
        chatId: id,
        createdAt: existingMessage?.createdAt ?? new Date(),
        id: message.id,
        parts: message.parts,
        role: "user",
      },
    ],
  });

  const stream = createUIMessageStream({
    execute: async ({ writer }) => {
      const textId = generateUUID();

      writer.write({ id: textId, type: "text-start" });
      for (const piece of splitIntoStreamPieces(buildMockReply(userText, cluster, skills, { artifactNotes, language: responseLanguage, length: responseLength, memories }))) {
        if (request.signal.aborted) {
          break;
        }
        writer.write({ delta: piece, id: textId, type: "text-delta" });
        await wait(STREAM_DELAY_MS);
      }
      writer.write({ id: textId, type: "text-end" });

      if (newChatTitle) {
        writer.write({ data: newChatTitle, type: "data-chat-title" });
      }
    },
    generateId: generateUUID,
    onEnd: async ({ messages: finishedMessages }) => {
      await saveMessages({
        messages: finishedMessages.map((finishedMessage) => ({
          attachments: [],
          chatId: id,
          createdAt: new Date(),
          id: finishedMessage.id,
          parts: finishedMessage.parts,
          role: finishedMessage.role,
        })),
      });
    },
    onError: () => "Something went wrong while preparing the reply.",
  });

  return createUIMessageStreamResponse({ stream });
}

export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("id");

  if (!id) {
    return new PlanwiseError("bad_request:api").toResponse();
  }

  const session = await auth();
  const chat = await getChatById({ id });

  if (!chat) {
    return new PlanwiseError("not_found:chat").toResponse();
  }

  if (chat.userId !== session.user.id) {
    return new PlanwiseError("forbidden:chat").toResponse();
  }

  return Response.json(chat, { status: 200 });
}

export async function DELETE(request: Request) {
  const id = new URL(request.url).searchParams.get("id");

  if (!id) {
    return new PlanwiseError("bad_request:api").toResponse();
  }

  const session = await auth();
  const chat = await getChatById({ id });

  if (chat?.userId !== session.user.id) {
    return new PlanwiseError("forbidden:chat").toResponse();
  }

  const deletedChat = await deleteChatById({ id });

  return Response.json(deletedChat, { status: 200 });
}

/** Renames, pins or archives a chat. Only the fields in the body change. */
export async function PATCH(request: Request) {
  const parsed = chatUpdateSchema.safeParse(await request.json());

  if (!parsed.success) {
    return new PlanwiseError("bad_request:api").toResponse();
  }

  const { archived, clusterId, id, pinned, title } = parsed.data;
  const session = await auth();
  const chat = await getChatById({ id });

  if (!chat) {
    return new PlanwiseError("not_found:chat").toResponse();
  }

  if (chat.userId !== session.user.id) {
    return new PlanwiseError("forbidden:chat").toResponse();
  }

  if (title) {
    await updateChatTitleById({ chatId: id, title });
  }
  const updatedChat = await updateChatFlagsById({
    archived,
    chatId: id,
    clusterId,
    pinned,
  });

  return Response.json(updatedChat, { status: 200 });
}
