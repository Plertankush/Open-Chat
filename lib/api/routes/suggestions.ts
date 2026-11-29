import { auth } from "@/lib/auth";
import { getSuggestionsByDocumentId } from "@/lib/db/queries";
import { PlanwiseError } from "@/lib/errors";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const documentId = searchParams.get("documentId");

  if (!documentId) {
    return new PlanwiseError(
      "bad_request:api",
      "Parameter documentId is required."
    ).toResponse();
  }

  const session = await auth();

  if (!session?.user) {
    return new PlanwiseError("unauthorized:suggestions").toResponse();
  }

  const suggestions = await getSuggestionsByDocumentId({
    documentId,
  });

  const [suggestion] = suggestions;

  if (!suggestion) {
    return Response.json([], { status: 200 });
  }

  if (suggestion.userId !== session.user.id) {
    return new PlanwiseError("forbidden:api").toResponse();
  }

  return Response.json(suggestions, { status: 200 });
}
