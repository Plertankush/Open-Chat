import { z } from "zod";
import { RESPONSE_LANGUAGES, RESPONSE_LENGTHS } from "@/lib/preferences";

const textPartSchema = z.object({
  text: z.string().min(1).max(2000),
  type: z.enum(["text"]),
});

const filePartSchema = z.object({
  mediaType: z.enum(["image/jpeg", "image/png"]),
  name: z.string().min(1).max(100),
  type: z.enum(["file"]),
  url: z.url(),
});

const partSchema = z.union([textPartSchema, filePartSchema]);

const userMessageSchema = z.object({
  id: z.uuid(),
  parts: z.array(partSchema),
  role: z.enum(["user"]),
});

const toolApprovalMessageSchema = z.object({
  id: z.string(),
  parts: z.array(z.record(z.string(), z.unknown())),
  role: z.enum(["user", "assistant"]),
});

/** A skill the person picked for this message: its name and what it should do. */
const requestSkillSchema = z.object({
  description: z.string().max(400),
  instructions: z.string().max(2000),
  name: z.string().max(80),
});

export const postRequestBodySchema = z.object({
  clusterId: z.string().optional(),
  id: z.uuid(),
  message: userMessageSchema.optional(),
  messages: z.array(toolApprovalMessageSchema).optional(),
  selectedChatModel: z.string(),
  selectedVisibilityType: z.enum(["public", "private"]),
  skills: z.array(requestSkillSchema).max(10).optional(),
  /** Settings > AI Preferences and General, sent with every message. */
  autoTitles: z.boolean().optional(),
  responseLength: z.enum(RESPONSE_LENGTHS).optional(),
  responseLanguage: z.enum(RESPONSE_LANGUAGES).optional(),
  /** Short notes that the person edited an artifact by hand since the last message. */
  artifactNotes: z.array(z.string().max(1000)).max(10).optional(),
  /** Saved personal memories, only when memory is on. */
  memories: z.array(z.string().max(500)).max(100).optional(),
});

export type PostRequestBody = z.infer<typeof postRequestBodySchema>;
