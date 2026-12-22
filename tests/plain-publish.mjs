/* A CATALOG WHOSE OWN PLACE IS A PLAIN FOLDER, PUBLISHED. publishProject takes no folder (tests/publish-no-plain.mjs): it publishes to
 * the place the project names, so a leg that needs an edition in a plain folder names that place first, as setPublishFolder does, and
 * then publishes. This was `publishProject(dir, { folder, ...opts })`, the option the product never passed.
 *
 *     import { publishAt } from "./plain-publish.mjs";
 *     await publishAt(S, dir, share, { notes: "one" });      // S is the module src/studio.mjs (or the thread's copy of it)
 */
export async function publishAt(S, dir, folder, opts) {
  S.setPublishFolder(dir, folder);
  return S.publishProject(dir, opts);
}
