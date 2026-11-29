import { modelCapabilities } from "@/lib/ai/models";

export function GET() {
  return Response.json(modelCapabilities);
}
