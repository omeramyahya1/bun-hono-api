import { createHash, randomBytes } from "node:crypto";

export async function hashPassword(password: string): Promise<string> {
  const hash = await Bun.password.hash(password, "argon2d");

  return hash;
}

export async function verifyPassword(
  password: string,
  hash: string,
): Promise<boolean> {
  const isMatch = await Bun.password.verify(password, hash);

  return isMatch;
}

export function generateApiKey() {
  const raw = randomBytes(32).toString("base64");
  const hash = createHash("sha256").update(raw).digest("hex");
  const prefix = raw.slice(0, 8); // first 8 values of the string

  return { raw, hash, prefix };
}
