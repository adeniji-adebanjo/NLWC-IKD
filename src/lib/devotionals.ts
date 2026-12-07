import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  Timestamp,
  DocumentSnapshot,
} from "firebase/firestore";
import { db } from "./firebase";
import { getAuthorizationHeader } from "./authClient";

// ──────────────────────────────────────────────
// Types
// ──────────────────────────────────────────────

export interface Devotional {
  id: string;
  title: string;
  scheduledDate: Timestamp;
  pdfUrl: string;
  storagePath: string;
  createdAt: Timestamp;
}

export interface DevotionalInput {
  title: string;
  scheduledDate: Date;
  file: File;
}

const COLLECTION = "devotionals";

// ──────────────────────────────────────────────
// Public Queries
// ──────────────────────────────────────────────

/** Get the most recent devotional whose scheduledDate <= now */
export async function getLatestDevotional(): Promise<Devotional | null> {
  const q = query(
    collection(db, COLLECTION),
    where("scheduledDate", "<=", Timestamp.now()),
    orderBy("scheduledDate", "desc"),
    limit(1),
  );
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const d = snap.docs[0];
  return { id: d.id, ...d.data() } as Devotional;
}

/** Get a single devotional by ID */
export async function getDevotionalById(
  id: string,
): Promise<Devotional | null> {
  const docRef = doc(db, COLLECTION, id);
  const snap = await getDoc(docRef);
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Devotional;
}

/** Get chronologically adjacent devotionals (for prev/next navigation) */
export async function getAdjacentDevotionals(scheduledDate: Timestamp) {
  // Previous (earlier date)
  const prevQ = query(
    collection(db, COLLECTION),
    where("scheduledDate", "<", scheduledDate),
    where("scheduledDate", "<=", Timestamp.now()),
    orderBy("scheduledDate", "desc"),
    limit(1),
  );

  // Next (later date, but still <= now)
  const nextQ = query(
    collection(db, COLLECTION),
    where("scheduledDate", ">", scheduledDate),
    where("scheduledDate", "<=", Timestamp.now()),
    orderBy("scheduledDate", "asc"),
    limit(1),
  );

  const [prevSnap, nextSnap] = await Promise.all([
    getDocs(prevQ),
    getDocs(nextQ),
  ]);

  const prev = prevSnap.empty
    ? null
    : ({ id: prevSnap.docs[0].id, ...prevSnap.docs[0].data() } as Devotional);
  const next = nextSnap.empty
    ? null
    : ({ id: nextSnap.docs[0].id, ...nextSnap.docs[0].data() } as Devotional);

  return { prev, next };
}

/** Paginated list of published devotionals (scheduledDate <= now) */
export async function getPublishedDevotionals(
  pageSize: number = 12,
  lastDoc?: DocumentSnapshot,
  filter?: { month: number; year: number }, // month is 0-11
) {
  let baseQuery = query(
    collection(db, COLLECTION),
    where("scheduledDate", "<=", Timestamp.now()),
    orderBy("scheduledDate", "desc"),
  );

  if (filter) {
    const startDate = new Date(filter.year, filter.month, 1);
    const endDate = new Date(filter.year, filter.month + 1, 1);
    const startTs = Timestamp.fromDate(startDate);
    const endTs = Timestamp.fromDate(endDate);

    baseQuery = query(
      collection(db, COLLECTION),
      where("scheduledDate", ">=", startTs),
      where("scheduledDate", "<", endTs),
      // We still need this to ensure they are published,
      // though month filter usually implies past dates
      where("scheduledDate", "<=", Timestamp.now()),
      orderBy("scheduledDate", "desc"),
    );
  }

  let finalQuery = query(baseQuery, limit(pageSize));

  if (lastDoc) {
    finalQuery = query(baseQuery, startAfter(lastDoc), limit(pageSize));
  }

  const snap = await getDocs(finalQuery);
  const devotionals = snap.docs.map(
    (d) => ({ id: d.id, ...d.data() }) as Devotional,
  );
  const lastVisible = snap.docs[snap.docs.length - 1] || null;
  return { devotionals, lastVisible, hasMore: snap.docs.length === pageSize };
}

// ──────────────────────────────────────────────
// Admin Queries
// ──────────────────────────────────────────────

/** Get ALL devotionals (including future-dated) for admin */
export async function getAllDevotionals(): Promise<Devotional[]> {
  const q = query(collection(db, COLLECTION), orderBy("scheduledDate", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Devotional);
}

// ──────────────────────────────────────────────
// Admin Mutations
// ──────────────────────────────────────────────

/** The error message in a failed response, JSON or not (Vercel's are text). */
async function errorFrom(
  response: Response,
  fallback: string,
): Promise<string> {
  const text = await response.text().catch(() => "");
  try {
    const body = JSON.parse(text) as { error?: string };
    if (body.error) return body.error;
  } catch {
    // Not JSON.
  }
  if (response.status === 413 || /PAYLOAD_TOO_LARGE/.test(text)) {
    return "That file is too large to upload.";
  }
  return `${fallback} (${response.status})`;
}

/** Thrown when the browser can't reach S3 at all (CORS, offline). */
class DirectUploadBlocked extends Error {}

/** PUT a file to a presigned S3 URL, reporting progress (0–1). */
function putToS3(
  uploadUrl: string,
  headers: Record<string, string>,
  file: File,
  onFraction: (f: number) => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", uploadUrl);
    for (const [k, v] of Object.entries(headers)) xhr.setRequestHeader(k, v);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onFraction(e.loaded / e.total);
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) return resolve();
      const code = /<Code>([^<]+)<\/Code>/.exec(xhr.responseText)?.[1];
      reject(
        new Error(
          `Upload to storage failed (${xhr.status}${code ? ` ${code}` : ""})`,
        ),
      );
    };
    // Status 0: the request never got an answer the page may read.
    xhr.onerror = () =>
      reject(new DirectUploadBlocked("Couldn't reach storage"));
    xhr.send(file);
  });
}

/**
 * Store a devotional PDF in S3 and return { url, publicId }. The browser
 * uploads it straight to S3 with a link from /api/devotionals/upload-url,
 * so any size works (Vercel refuses requests over 4.5 MB). If the browser
 * can't reach S3 (e.g. localhost isn't in the bucket's CORS rules), it
 * falls back to uploading through /api/devotionals/upload.
 */
async function uploadDevotionalFile(
  file: File,
  { title, publicId }: { title?: string; publicId?: string },
  onProgress?: (progress: number) => void,
): Promise<{ url: string; publicId: string }> {
  onProgress?.(10);
  const authHeader = await getAuthorizationHeader();

  const linkRes = await fetch("/api/devotionals/upload-url", {
    method: "POST",
    headers: { Authorization: authHeader, "Content-Type": "application/json" },
    body: JSON.stringify({
      fileName: file.name,
      title: title ?? "",
      publicId: publicId ?? "",
      size: file.size,
    }),
  });
  if (!linkRes.ok) throw new Error(await errorFrom(linkRes, "Upload failed"));
  const link = (await linkRes.json()) as {
    uploadUrl: string;
    headers: Record<string, string>;
    url: string;
    publicId: string;
  };

  try {
    await putToS3(link.uploadUrl, link.headers, file, (f) =>
      onProgress?.(10 + Math.round(f * 70)),
    );
    return { url: link.url, publicId: link.publicId };
  } catch (err) {
    if (!(err instanceof DirectUploadBlocked)) throw err;
  }

  // Fallback: through our server (fine locally; on Vercel only up to 4.5 MB).
  const formData = new FormData();
  formData.append("file", file);
  if (title) formData.append("title", title);
  if (publicId) formData.append("publicId", publicId);
  const response = await fetch("/api/devotionals/upload", {
    method: "POST",
    headers: { Authorization: authHeader },
    body: formData,
  });
  if (!response.ok) throw new Error(await errorFrom(response, "Upload failed"));
  return response.json();
}

/** Upload PDF and create a Firestore document */
export async function createDevotional(
  input: DevotionalInput,
  onProgress?: (progress: number) => void,
): Promise<string> {
  const { url, publicId } = await uploadDevotionalFile(
    input.file,
    { title: input.title },
    onProgress,
  );
  onProgress?.(80);

  try {
    const docRef = await addDoc(collection(db, COLLECTION), {
      title: input.title,
      scheduledDate: Timestamp.fromDate(input.scheduledDate),
      pdfUrl: url,
      storagePath: publicId,
      createdAt: Timestamp.now(),
    });

    onProgress?.(100);
    return docRef.id;
  } catch (dbError) {
    console.error("Firestore addDoc failed:", dbError);
    throw dbError;
  }
}

/** Update title and/or scheduled date */
export async function updateDevotional(
  id: string,
  data: { title?: string; scheduledDate?: Date },
) {
  const updateData: Record<string, unknown> = {};
  if (data.title !== undefined) updateData.title = data.title;
  if (data.scheduledDate !== undefined)
    updateData.scheduledDate = Timestamp.fromDate(data.scheduledDate);

  await updateDoc(doc(db, COLLECTION, id), updateData);
}

/** Replace the PDF file in Storage (same path → overwrite) */
export async function replaceDevotionalPdf(
  id: string,
  newFile: File,
  onProgress?: (progress: number) => void,
) {
  const devotional = await getDevotionalById(id);
  if (!devotional) throw new Error("Devotional not found");

  // Same S3 key, so the file is overwritten in place.
  const { url, publicId } = await uploadDevotionalFile(
    newFile,
    { publicId: devotional.storagePath },
    onProgress,
  );
  onProgress?.(80);

  // publicId changes when an old Cloudinary devotional is replaced (it moves
  // to S3), so store it too.
  await updateDoc(doc(db, COLLECTION, id), {
    pdfUrl: url,
    ...(publicId ? { storagePath: publicId } : {}),
  });
  onProgress?.(100);
}

/** Delete both the Firestore document and the stored PDF (S3, or Cloudinary for old ones) */
export async function deleteDevotional(id: string) {
  const devotional = await getDevotionalById(id);
  if (!devotional) throw new Error("Devotional not found");

  // Delete from Cloudinary
  try {
    const authHeader = await getAuthorizationHeader();
    const response = await fetch("/api/devotionals/delete", {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: authHeader,
      },
      body: JSON.stringify({ publicId: devotional.storagePath }),
    });

    if (!response.ok) {
      const error = await response.json();
      console.warn(
        "Cloudinary deletion failed, but continuing with Firestore:",
        error,
      );
    }
  } catch (err) {
    console.warn("Error calling Cloudinary delete API:", err);
  }

  // Delete Firestore document
  await deleteDoc(doc(db, COLLECTION, id));
}
