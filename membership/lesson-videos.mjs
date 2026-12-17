const VIDEO_PATH = /^(\/preview)?\/lesson-videos\/([A-Za-z0-9]{8,20})(\.mp4)?$/;
const SINGLE_RANGE = /^bytes=(\d*)-(\d*)$/i;
const responseHeaders = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
};

function requestedRange(header, size) {
  const match = SINGLE_RANGE.exec(header);
  if (!match || (!match[1] && !match[2])) return null;
  if (!match[1]) {
    const suffix = Number(match[2]);
    return suffix > 0 ? { offset: Math.max(0, size - suffix), length: Math.min(size, suffix) } : null;
  }
  const offset = Number(match[1]);
  const end = match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  return offset <= end ? { offset, length: end - offset + 1 } : null;
}

// Call after checking membership or preview access.
export async function serveLessonVideo(request, bucket) {
  const route = VIDEO_PATH.exec(new URL(request.url).pathname);
  if (!route) return null;
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response(null, { status: 405, headers: { ...responseHeaders, Allow: "GET, HEAD" } });
  }

  const [, , id, isMedia] = route;
  if (!bucket) return new Response(null, { status: 503, headers: responseHeaders });

  const key = `word-wall/${id}.mp4`;
  if (!isMedia) {
    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Math lesson video</title><style>html,body{height:100%;margin:0;background:#000}video{width:100%;height:100%;display:block}</style></head><body><video src="${id}.mp4" controls controlslist="nodownload" autoplay playsinline preload="metadata" aria-label="Math lesson video"></video></body></html>`;
    return new Response(request.method === "HEAD" ? null : html, {
      headers: {
        ...responseHeaders,
        "Content-Type": "text/html; charset=utf-8",
        "Content-Security-Policy": "default-src 'none'; media-src 'self'; style-src 'unsafe-inline'; frame-ancestors 'self'",
      },
    });
  }

  const range = request.method === "GET" ? request.headers.get("Range") : null;
  let object;
  let selected;
  let totalSize;
  if (range) {
    const metadata = await bucket.head(key);
    if (!metadata) return new Response(null, { status: 404, headers: responseHeaders });
    totalSize = metadata.size;
    selected = requestedRange(range, totalSize);
    if (!selected) {
      return new Response(null, {
        status: 416,
        headers: { ...responseHeaders, "Content-Range": `bytes */${totalSize}`, "Accept-Ranges": "bytes" },
      });
    }
    object = await bucket.get(key, { range: selected, onlyIf: { etagMatches: metadata.etag } });
    if (object && !("body" in object)) {
      return new Response(null, { status: 412, headers: responseHeaders });
    }
  } else {
    object = await (request.method === "HEAD" ? bucket.head(key) : bucket.get(key));
  }
  if (!object) return new Response(null, { status: 404, headers: responseHeaders });

  const headers = new Headers({
    ...responseHeaders,
    "Content-Type": "video/mp4",
    "Accept-Ranges": "bytes",
    "Content-Length": String(selected ? selected.length : object.size),
    ETag: object.httpEtag,
  });
  if (selected) headers.set("Content-Range", `bytes ${selected.offset}-${selected.offset + selected.length - 1}/${totalSize}`);
  return new Response(request.method === "HEAD" ? null : object.body, { status: selected ? 206 : 200, headers });
}
