/* The private bucket of release files, served read only: etiuda.dev/files/* and, for a Test Service, /files-staging/*.
   FILES_PREFIX names the one folder a deployment reads; a path is its object's key. GET and HEAD over https, one "bytes=N-"
   range. Nothing is listed, redirected or logged. */
const NUMBERS = "(?:0|[1-9][0-9]{0,2})\\.(?:0|[1-9][0-9]{0,2})\\.(?:0|[1-9][0-9]{0,2})";
const NAME = "([A-Za-z0-9][A-Za-z0-9._-]{0,119})";
const shape = (folder, version) => new RegExp("^/" + folder + "(?:desk|studio)/" + version + "/" + NAME + "$");
/* Only a test note may carry a -test.N version, so only the staging folder holds one. */
const SHAPES = new Map([["files/", shape("files/", NUMBERS)], ["files-staging/", shape("files-staging/", NUMBERS + "(?:-test\\.[1-9][0-9]{0,2})?")]]);
const KINDS = /\.(?:exe|deb|AppImage)$/;
const FROM = /^bytes=([0-9]{1,15})-$/;

const nothing = (status, extra) => new Response(null, { status, headers: Object.assign({ "cache-control": "no-store" }, extra) });

/* no-transform: a compressed answer would lose the length and the byte positions a resume counts in. */
function headersOf(object, name, length) {
  return {
    "content-type": "application/octet-stream",
    "content-length": String(length),
    "content-disposition": 'attachment; filename="' + name + '"',
    "x-content-type-options": "nosniff",
    "cache-control": "public, max-age=31536000, immutable, no-transform",
    "accept-ranges": "bytes",
    etag: object.httpEtag,
  };
}

async function serve(request, bucket, key, name) {
  const headOnly = request.method === "HEAD";
  const asked = headOnly ? null : FROM.exec(request.headers.get("range") || "");
  if (headOnly || asked) {
    const known = await bucket.head(key);
    if (!known) return nothing(404);
    if (headOnly) return new Response(null, { status: 200, headers: headersOf(known, name, known.size) });
    const only = request.headers.get("if-range");
    if (!only || only === known.httpEtag) {
      const from = Number(asked[1]);
      if (from >= known.size) return nothing(416, { "content-range": "bytes */" + known.size });
      const part = await bucket.get(key, { range: { offset: from } });
      if (!part) return nothing(404);
      const headers = headersOf(part, name, known.size - from);
      headers["content-range"] = "bytes " + from + "-" + (known.size - 1) + "/" + known.size;
      return new Response(part.body, { status: 206, headers });
    }
  }
  const whole = await bucket.get(key);
  return whole ? new Response(whole.body, { status: 200, headers: headersOf(whole, name, whole.size) }) : nothing(404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const folder = env.FILES_PREFIX; /* plant:files-wall */
    const paths = SHAPES.get(folder);
    const read = request.method === "GET" || request.method === "HEAD";
    const found = paths && read && url.protocol === "https:" && url.search === "" ? paths.exec(url.pathname) : null;
    if (!found || !KINDS.test(found[1]) || !env.FILES) return nothing(404);
    try {
      return await serve(request, env.FILES, url.pathname.slice(1), found[1]);
    } catch {
      return nothing(503);
    }
  },
};
