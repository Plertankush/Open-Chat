import type { Chat, Cluster, ClusterFile } from "./schema";
import { byCreatedAtDesc, getStore, persist } from "./queries";
import { generateUUID } from "../utils";

/** Data layer for clusters (groups of related chats). Same store and rules as `queries.ts`. */

export const DEFAULT_CLUSTER_NAME = "Untitled cluster";

export async function createCluster({
  userId,
  name = DEFAULT_CLUSTER_NAME,
}: {
  userId: string;
  name?: string;
}) {
  const now = new Date();
  const cluster: Cluster = {
    createdAt: now,
    facts: {},
    files: [],
    id: generateUUID(),
    instructions: "",
    memory: [],
    name,
    updatedAt: now,
    userId,
  };
  getStore().clusters.set(cluster.id, cluster);
  persist();
  return cluster;
}

export async function getClusterById({ id }: { id: string }) {
  return getStore().clusters.get(id) ?? null;
}

/** A cluster with how many chats it holds and when it was last active (changed, or got a chat). */
function summarizeCluster(cluster: Cluster, clusterChats: Chat[]) {
  const lastActivity = Math.max(
    cluster.updatedAt.getTime(),
    ...clusterChats.map((chat) => chat.createdAt.getTime())
  );

  return {
    ...cluster,
    chatCount: clusterChats.length,
    updatedAt: new Date(lastActivity),
  };
}

/** Every cluster of a person, most recently active first, with how many chats each holds. */
export async function getClustersByUserId({ userId }: { userId: string }) {
  const { chats, clusters } = getStore();
  const activeChats = [...chats.values()].filter((chat) => !chat.archived);

  return [...clusters.values()]
    .filter((cluster) => cluster.userId === userId)
    .map((cluster) =>
      summarizeCluster(
        cluster,
        activeChats.filter((chat) => chat.clusterId === cluster.id)
      )
    )
    .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
}

/** One cluster with its chat count and last activity, for its own page. */
export async function getClusterSummary({ id }: { id: string }) {
  const cluster = getStore().clusters.get(id);

  if (!cluster) {
    return null;
  }

  return summarizeCluster(cluster, await getChatsByClusterId({ clusterId: id }));
}

export async function getChatsByClusterId({
  clusterId,
}: {
  clusterId: string;
}): Promise<Chat[]> {
  return [...getStore().chats.values()]
    .filter((chat) => chat.clusterId === clusterId && !chat.archived)
    .sort(byCreatedAtDesc);
}

type ClusterChanges = Partial<
  Pick<Cluster, "name" | "instructions" | "memory" | "facts"> & { files: ClusterFile[] }
>;

export async function updateClusterById({
  id,
  changes,
}: {
  id: string;
  changes: ClusterChanges;
}) {
  const cluster = getStore().clusters.get(id);
  if (!cluster) {
    return null;
  }

  Object.assign(cluster, changes, { updatedAt: new Date() });
  persist();
  return cluster;
}

/** Deletes a cluster. Its chats are kept and simply leave the cluster. */
export async function deleteClusterById({ id }: { id: string }) {
  const { chats, clusters } = getStore();

  for (const chat of chats.values()) {
    if (chat.clusterId === id) {
      chat.clusterId = null;
    }
  }
  clusters.delete(id);
  persist();
}
