/**
 * Resuming a stream is not supported: replies are generated and finished in one request,
 * so there is never anything to resume.
 */
export function GET() {
  return new Response(null, { status: 204 });
}
