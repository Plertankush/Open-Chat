import { getSuggestionsByDocumentId } from "@/lib/db/queries";

export async function getSuggestions({ documentId }: { documentId: string }) {
  return getSuggestionsByDocumentId({ documentId });
}
