import "server-only";
import { deflateRawSync, inflateRawSync } from "node:zlib";

// The snapshot is an optimization hint. The caller must atomically compare its
// revision against the authoritative store before committing any change.
export type Snapshot<T, Revision extends string | number> = { session: T; revision: Revision };

export function encodeSnapshot<T, Revision extends string | number>(snapshot: Snapshot<T, Revision>, encrypt: (value: string) => string) {
  const packed = deflateRawSync(Buffer.from(JSON.stringify(snapshot))).toString("base64url");
  const encrypted = encrypt(packed);
  // Leave space for cookie attributes and the other attempt cookie.
  return encrypted.length <= 3500 ? encrypted : undefined;
}

export function decodeSnapshot<T, Revision extends string | number>(cookie: string | undefined, decrypt: (value: string) => unknown): Snapshot<T, Revision> | undefined {
  if (!cookie || cookie.length > 3500) return;
  try {
    const packed = decrypt(cookie);
    if (typeof packed !== "string") return;
    return JSON.parse(inflateRawSync(Buffer.from(packed, "base64url"), { maxOutputLength: 16000 }).toString("utf8"));
  } catch { return; }
}
