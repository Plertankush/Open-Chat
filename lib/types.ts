import type { UIMessage } from "ai";
import { z } from "zod";
import type { ArtifactKind } from "@/components/chat/artifact";
import type { Suggestion } from "./db/schema";

export const messageMetadataSchema = z.object({
  createdAt: z.string(),
});

export type MessageMetadata = z.infer<typeof messageMetadataSchema>;

type DocumentSummary = { id: string; kind: ArtifactKind; title: string };
type ToolError = { error: string };

/** Tool calls a message can contain, with the input and output each one carries. */
export type ChatTools = {
  createDocument: {
    input: { kind: ArtifactKind; title: string };
    output: DocumentSummary & { content: string };
  };
  updateDocument: {
    input: { description: string; id: string };
    output: ToolError | (DocumentSummary & { content: string });
  };
  requestSuggestions: {
    input: { documentId: string };
    output: ToolError | (DocumentSummary & { message: string });
  };
};

export type WaitingStatusData = {
  phase: "waiting" | "still-waiting" | "health" | "thinking";
  message: string;
  modelId: string;
  modelName: string;
};

export type CustomUIDataTypes = {
  textDelta: string;
  imageDelta: string;
  sheetDelta: string;
  codeDelta: string;
  suggestion: Suggestion;
  appendMessage: string;
  id: string;
  title: string;
  kind: ArtifactKind;
  clear: null;
  finish: null;
  "chat-title": string;
  "waiting-status": WaitingStatusData;
};

export type ChatMessage = UIMessage<
  MessageMetadata,
  CustomUIDataTypes,
  ChatTools
>;

export type Attachment = {
  name: string;
  url: string;
  contentType: string;
};
