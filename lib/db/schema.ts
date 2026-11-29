/**
 * Shapes of the stored records. Plain types for now; they match the tables the real database will have.
 */

import type { ArtifactKind } from "@/components/chat/artifact";
import type { ArtifactStyle } from "@/lib/artifacts/style";

export type Visibility = "public" | "private";

export type Chat = {
  id: string;
  title: string;
  userId: string;
  visibility: Visibility;
  /** Pinned chats are listed first in the sidebar. */
  pinned: boolean;
  /** Archived chats are hidden from the sidebar and listed in Settings. */
  archived: boolean;
  /** The cluster this chat belongs to, or `null`. */
  clusterId: string | null;
  createdAt: Date;
};

/** A file added to a cluster. Only the name and size are kept while there is no file storage. */
export type ClusterFile = {
  id: string;
  name: string;
  size: number;
};

/**
 * A group of chats about related topics. Its instructions, memory notes and files are shared by
 * every chat in the cluster, so a new chat opened inside it starts with that context.
 */
export type Cluster = {
  id: string;
  userId: string;
  name: string;
  instructions: string;
  /** Short notes every chat in the cluster should remember. */
  memory: string[];
  /** The project facts every artifact must agree with (see lib/artifacts/facts.ts). A fact not known yet is left out. */
  facts: Record<string, string>;
  files: ClusterFile[];
  createdAt: Date;
  /** Last time the cluster itself was changed. */
  updatedAt: Date;
};

/**
 * A file or photo the person uploaded to the Library. The file itself is kept in the browser's
 * file storage (`lib/file-store.ts`) under the same `id`; this record holds the details.
 */
export type LibraryItem = {
  id: string;
  userId: string;
  name: string;
  size: number;
  mimeType: string;
  /** Small JPEG data URL for photos, `null` for other files. */
  thumbnail: string | null;
  createdAt: Date;
  /** Last time the file was opened in the preview, `null` if never. */
  openedAt: Date | null;
};

export type DBMessage = {
  id: string;
  chatId: string;
  role: string;
  parts: unknown;
  attachments: unknown;
  createdAt: Date;
};

export type Document = {
  id: string;
  title: string;
  kind: ArtifactKind;
  content: string | null;
  userId: string;
  createdAt: Date;
  /** The chat this artifact came from, when it was saved from one. */
  chatId?: string | null;
  /** The artifact type (a PRD, a Dockerfile). Older artifacts have none and open by their kind. */
  typeId?: string | null;
  /** The look of the artifact, written by the model or the person (see lib/artifacts/style.ts). Never creates a new version. */
  style?: ArtifactStyle | null;
  /** Who wrote this version. */
  source?: "ai" | "user" | "restore" | null;
  /** The instruction that produced an "ai" version. */
  prompt?: string | null;
  /** A name the person gave this version. */
  label?: string | null;
  /** Headings of sections that regeneration must not change. */
  lockedSections?: string[] | null;
  /** When this version was last written (an ISO time). A version being typed keeps moving it forward. */
  updatedAt?: string | null;
};

export type Suggestion = {
  id: string;
  documentId: string;
  documentCreatedAt: Date;
  originalText: string;
  suggestedText: string;
  description: string | null;
  isResolved: boolean;
  userId: string;
  createdAt: Date;
};
