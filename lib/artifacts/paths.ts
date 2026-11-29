/** Addresses of the artifact pages. One place, so a link and a redirect never disagree. */

export const ARTIFACTS_PATH = "/artifacts";
export const NEW_ARTIFACT_PATH = "/artifacts/new";

/** The page of one artifact: preview, edit, history, review, theme and export. */
export const artifactPath = (id: string) => `/artifacts/${encodeURIComponent(id)}`;
