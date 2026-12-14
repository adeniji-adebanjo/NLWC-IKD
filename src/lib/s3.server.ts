// Server-only: minimal Amazon S3 client (PUT / DELETE / HEAD, presigned
// uploads, bucket CORS) with AWS Signature Version 4, using Node's crypto,
// so no AWS SDK dependency.
//
// Config: S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY, S3_REGION (default
// us-east-2) and S3_BUCKET (default nlwc-ikorodu). Not the standard AWS_*
// names: Netlify (which runs the site on AWS Lambda) reserves those. The
// AWS_* names are still read as a fallback for local .env files. The key's IAM user
// only needs s3:PutObject / GetObject / DeleteObject on the prefixes it
// writes (e.g. Daily_Devotionals/*).
import { createHash, createHmac } from "crypto";

export interface S3Config {
  accessKeyId: string;
  secretAccessKey: string;
  region: string;
  bucket: string;
}

export function s3Config(): S3Config | null {
  const env = (name: string) =>
    process.env[`S3_${name}`]?.trim() ||
    process.env[`AWS_${name}`]?.trim() ||
    "";
  const accessKeyId = env("ACCESS_KEY_ID");
  const secretAccessKey = env("SECRET_ACCESS_KEY");
  if (!accessKeyId || !secretAccessKey) return null;
  return {
    accessKeyId,
    secretAccessKey,
    // The bucket is in Ohio. Its own setting, so a general AWS_REGION meant
    // for something else can never send uploads to the wrong region.
    region:
      process.env.S3_REGION?.trim() ||
      process.env.AWS_S3_REGION?.trim() ||
      "us-east-2",
    bucket:
      process.env.S3_BUCKET?.trim() ||
      process.env.AWS_S3_BUCKET?.trim() ||
      "nlwc-ikorodu",
  };
}

const sha256 = (data: string | Buffer) =>
  createHash("sha256").update(data).digest("hex");
const hmac = (key: string | Buffer, data: string) =>
  createHmac("sha256", key).update(data).digest();

/** RFC 3986 encoding per path segment, as SigV4 requires (keeps the slashes). */
export function encodeKey(key: string): string {
  return key
    .split("/")
    .map((seg) =>
      encodeURIComponent(seg).replace(
        /[!'()*]/g,
        (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`,
      ),
    )
    .join("/");
}

/** Public (virtual-hosted) URL of an object. */
export function objectUrl(
  config: Pick<S3Config, "bucket" | "region">,
  key: string,
): string {
  return `https://${config.bucket}.s3.${config.region}.amazonaws.com/${encodeKey(key)}`;
}

const hostOf = (config: Pick<S3Config, "bucket" | "region">) =>
  `${config.bucket}.s3.${config.region}.amazonaws.com`;

/** RFC 3986 encoding of one query-string component. */
const encodeRfc3986 = (s: string) =>
  encodeURIComponent(s).replace(
    /[!'()*]/g,
    (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`,
  );

/** SigV4 canonical query string: encoded, sorted by name. */
function canonicalQuery(query: Record<string, string>): string {
  return Object.keys(query)
    .sort()
    .map((k) => `${encodeRfc3986(k)}=${encodeRfc3986(query[k])}`)
    .join("&");
}

function signingKey(config: S3Config, date: string): Buffer {
  return hmac(
    hmac(
      hmac(hmac(`AWS4${config.secretAccessKey}`, date), config.region),
      "s3",
    ),
    "aws4_request",
  );
}

/** SigV4 headers for one request (exported for tests). */
export function signRequest(
  config: S3Config,
  method: string,
  key: string,
  {
    body,
    headers = {},
    query = {},
    now = new Date(),
  }: {
    body?: Buffer;
    headers?: Record<string, string>;
    query?: Record<string, string>;
    now?: Date;
  } = {},
): Record<string, string> {
  const host = hostOf(config);
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, ""); // YYYYMMDDTHHMMSSZ
  const date = amzDate.slice(0, 8);
  const payloadHash = sha256(body ?? "");

  const all: Record<string, string> = {
    ...Object.fromEntries(
      Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v.trim()]),
    ),
    host,
    "x-amz-content-sha256": payloadHash,
    "x-amz-date": amzDate,
  };
  const names = Object.keys(all).sort();
  const canonicalHeaders = names.map((n) => `${n}:${all[n]}\n`).join("");
  const signedHeaders = names.join(";");
  const canonicalRequest = [
    method,
    `/${encodeKey(key)}`,
    canonicalQuery(query),
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join("\n");

  const scope = `${date}/${config.region}/s3/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    scope,
    sha256(canonicalRequest),
  ].join("\n");
  const signature = createHmac("sha256", signingKey(config, date))
    .update(stringToSign)
    .digest("hex");

  // fetch sets Host itself; sending it again is refused.
  const rest: Record<string, string> = { ...all };
  delete rest.host;
  return {
    ...rest,
    Authorization: `AWS4-HMAC-SHA256 Credential=${config.accessKeyId}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`,
  };
}

async function s3Request(
  config: S3Config,
  method: "GET" | "PUT" | "DELETE" | "HEAD",
  key: string,
  opts: {
    body?: Buffer;
    headers?: Record<string, string>;
    query?: Record<string, string>;
  } = {},
): Promise<Response> {
  const headers = signRequest(config, method, key, opts);
  const qs = opts.query ? canonicalQuery(opts.query) : "";
  return fetch(objectUrl(config, key) + (qs ? `?${qs}` : ""), {
    method,
    headers,
    body: opts.body ? new Uint8Array(opts.body) : undefined,
    signal: AbortSignal.timeout(60_000),
  });
}

/**
 * A presigned PUT: a URL the browser can upload one object to directly, for
 * `expiresIn` seconds, without our server (and its request-size limit) in
 * the way. The browser must send exactly `headers` with the upload, as they
 * are part of the signature.
 */
export function presignPut(
  config: S3Config,
  key: string,
  {
    contentType,
    publicRead = false,
    cacheControl = "public, max-age=86400",
    expiresIn = 900,
    contentLength,
    now = new Date(),
  }: {
    contentType: string;
    publicRead?: boolean;
    cacheControl?: string;
    expiresIn?: number;
    /** Pins the upload to this many bytes (the browser sends it itself). */
    contentLength?: number;
    now?: Date;
  },
): { url: string; headers: Record<string, string> } {
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const date = amzDate.slice(0, 8);
  const scope = `${date}/${config.region}/s3/aws4_request`;

  const headers: Record<string, string> = {
    "cache-control": cacheControl,
    "content-type": contentType,
  };
  if (publicRead) headers["x-amz-acl"] = "public-read";
  const all: Record<string, string> = { ...headers, host: hostOf(config) };
  if (contentLength !== undefined)
    all["content-length"] = String(contentLength);
  const names = Object.keys(all).sort();
  const signedHeaders = names.join(";");

  const query: Record<string, string> = {
    "X-Amz-Algorithm": "AWS4-HMAC-SHA256",
    "X-Amz-Credential": `${config.accessKeyId}/${scope}`,
    "X-Amz-Date": amzDate,
    "X-Amz-Expires": String(expiresIn),
    "X-Amz-SignedHeaders": signedHeaders,
  };
  const canonicalRequest = [
    "PUT",
    `/${encodeKey(key)}`,
    canonicalQuery(query),
    names.map((n) => `${n}:${all[n]}\n`).join(""),
    signedHeaders,
    "UNSIGNED-PAYLOAD",
  ].join("\n");
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    scope,
    sha256(canonicalRequest),
  ].join("\n");
  const signature = createHmac("sha256", signingKey(config, date))
    .update(stringToSign)
    .digest("hex");

  return {
    url: `${objectUrl(config, key)}?${canonicalQuery(query)}&X-Amz-Signature=${signature}`,
    headers,
  };
}

/** The bucket's CORS rules (XML), or null when it has none. */
export async function getBucketCors(config: S3Config): Promise<string | null> {
  const res = await s3Request(config, "GET", "", { query: { cors: "" } });
  if (res.status === 404) return null; // NoSuchCORSConfiguration
  if (!res.ok) throw await failure(res, "S3 get CORS");
  return res.text();
}

/** Replace the bucket's CORS rules (needs s3:PutBucketCORS). */
export async function putBucketCors(
  config: S3Config,
  xml: string,
): Promise<void> {
  const body = Buffer.from(xml);
  const res = await s3Request(config, "PUT", "", {
    body,
    query: { cors: "" },
    headers: {
      "content-type": "application/xml",
      "content-md5": createHash("md5").update(body).digest("base64"),
    },
  });
  if (!res.ok) throw await failure(res, "S3 put CORS");
}

/**
 * Whether a browser on `origin` may PUT to `key` (the CORS preflight a real
 * upload sends first). Unsigned, like the browser's.
 */
export async function corsAllowsPut(
  config: Pick<S3Config, "bucket" | "region">,
  key: string,
  origin: string,
  requestHeaders = "content-type,cache-control,x-amz-acl",
): Promise<boolean> {
  const res = await fetch(objectUrl(config, key), {
    method: "OPTIONS",
    headers: {
      Origin: origin,
      "Access-Control-Request-Method": "PUT",
      "Access-Control-Request-Headers": requestHeaders,
    },
    signal: AbortSignal.timeout(15_000),
  });
  const allowed = res.headers.get("access-control-allow-origin");
  return res.ok && (allowed === "*" || allowed === origin);
}

async function failure(res: Response, what: string): Promise<Error> {
  const text = await res.text().catch(() => "");
  const code = /<Code>([^<]+)<\/Code>/.exec(text)?.[1];
  return new Error(`${what} failed: ${res.status}${code ? ` ${code}` : ""}`);
}

/**
 * Upload (or overwrite) an object; returns its URL. `publicRead` sets the
 * object's ACL so anyone can open it (how the bucket's sermon files are
 * public too).
 */
export async function putObject(
  config: S3Config,
  key: string,
  body: Buffer,
  contentType: string,
  {
    publicRead = false,
    cacheControl = "public, max-age=86400",
  }: { publicRead?: boolean; cacheControl?: string } = {},
): Promise<string> {
  const headers: Record<string, string> = {
    "content-type": contentType,
    "cache-control": cacheControl,
  };
  if (publicRead) headers["x-amz-acl"] = "public-read";
  const res = await s3Request(config, "PUT", key, { body, headers });
  if (!res.ok) throw await failure(res, "S3 upload");
  return objectUrl(config, key);
}

export async function deleteObject(
  config: S3Config,
  key: string,
): Promise<void> {
  const res = await s3Request(config, "DELETE", key);
  // S3 answers 204 whether or not the object existed.
  if (!res.ok) throw await failure(res, "S3 delete");
}

export async function headObject(
  config: S3Config,
  key: string,
): Promise<{ exists: boolean; size?: number }> {
  const res = await s3Request(config, "HEAD", key);
  if (res.status === 404) return { exists: false };
  if (!res.ok) throw new Error(`S3 HEAD failed: ${res.status}`);
  return { exists: true, size: Number(res.headers.get("content-length") ?? 0) };
}
