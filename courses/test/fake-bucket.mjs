// An in-memory stand-in for the storage (an R2 bucket): only what the Worker asks of it. Used by the tests and by
// preview.mjs's try-out of the Studio; nothing is kept after it stops.
export function fakeBucket(start = {}) {
  const files = new Map(), uploads = new Map();
  let n = 0;
  const bytes = (v) => new Uint8Array(typeof v === "string" ? Buffer.from(v) : v instanceof ArrayBuffer ? v.slice(0) : Buffer.from(v));
  const store = (key, value, opts = {}) => {
    const file = { body: bytes(value), etag: `e${++n}`, meta: opts.httpMetadata ?? {} };
    files.set(key, file);
    return { key, etag: file.etag };
  };
  const info = (key) => {
    const f = files.get(key);
    return f && { key, size: f.body.length, etag: f.etag, httpEtag: `"${f.etag}"`, writeHttpMetadata: (h) => { if (f.meta.contentType) h.set("content-type", f.meta.contentType); } };
  };
  for (const [k, v] of Object.entries(start)) store(k, v);
  return {
    keys: () => [...files.keys()].sort(),
    head: async (key) => info(key) ?? null,
    async get(key, opts = {}) {
      const o = info(key);
      if (!o) return null;
      let body = files.get(key).body, range;
      const m = /bytes=(\d*)-(\d*)/.exec(opts.range?.get?.("range") ?? "");
      if (m && (m[1] || m[2])) {
        const from = m[1] ? +m[1] : Math.max(0, o.size - +m[2]), to = m[1] && m[2] ? Math.min(+m[2], o.size - 1) : o.size - 1;
        range = { offset: from, length: to - from + 1 };
        body = body.slice(from, to + 1);
      }
      const text = async () => Buffer.from(body).toString("utf8");
      return { ...o, range, body, text, json: async () => JSON.parse(await text()), arrayBuffer: async () => body.slice().buffer };
    },
    async put(key, value, opts = {}) {
      if (opts.onlyIf?.etagMatches && files.get(key)?.etag !== opts.onlyIf.etagMatches) return null;
      return store(key, value, opts);
    },
    delete: async (key) => { files.delete(key); },
    async list({ prefix = "", cursor, limit = 1000 } = {}) {
      const all = [...files.keys()].filter((k) => k.startsWith(prefix)).sort(), from = +cursor || 0, to = from + limit;
      return { objects: all.slice(from, to).map((key) => info(key)), truncated: to < all.length, cursor: to < all.length ? String(to) : undefined };
    },
    async createMultipartUpload(key, opts = {}) {
      const uploadId = `u${++n}`;
      uploads.set(uploadId, { key, opts, parts: new Map() });
      return this.resumeMultipartUpload(key, uploadId);
    },
    resumeMultipartUpload(key, uploadId) {
      const mine = () => { const u = uploads.get(uploadId); if (!u || u.key !== key) throw new Error("no such upload"); return u; };
      return {
        key, uploadId,
        async uploadPart(partNumber, value) { const etag = `p${++n}`; mine().parts.set(partNumber, { etag, body: bytes(value) }); return { partNumber, etag }; },
        async complete(list) {
          const u = mine();
          const whole = Buffer.concat(list.map((p) => { const part = u.parts.get(p.partNumber); if (!part || part.etag !== p.etag) throw new Error("bad part"); return part.body; }));
          uploads.delete(uploadId);
          return store(key, whole, u.opts);
        },
        async abort() { mine(); uploads.delete(uploadId); },
      };
    },
  };
}
