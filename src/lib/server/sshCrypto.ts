import crypto from "crypto";

// Encrypts the per-team SSH password at rest in ssh_access.password, derived
// from the same AUTH_SECRET already used for session JWTs — no new secret
// to manage. AES-256-GCM, random IV per value.
function key() {
  return crypto
    .createHash("sha256")
    .update(process.env.AUTH_SECRET || "")
    .digest();
}

export function encrypt(plaintext: string): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key(), iv);
  const enc = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [iv, tag, enc].map((b) => b.toString("base64")).join(".");
}

export function decrypt(stored: string): string {
  const [ivB64, tagB64, encB64] = stored.split(".");
  const iv = Buffer.from(ivB64, "base64");
  const tag = Buffer.from(tagB64, "base64");
  const enc = Buffer.from(encB64, "base64");
  const decipher = crypto.createDecipheriv("aes-256-gcm", key(), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(enc), decipher.final()]).toString(
    "utf8",
  );
}

export function generatePassword(): string {
  return crypto
    .randomBytes(18)
    .toString("base64")
    .replace(/[+/=]/g, "")
    .slice(0, 20);
}
