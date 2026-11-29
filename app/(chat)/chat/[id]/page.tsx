export default function Page() {
  return null;
}

/** One placeholder page. Real ids are created in the browser, so they are read on the client. */
export function generateStaticParams() {
  return [{ id: "preview" }];
}
