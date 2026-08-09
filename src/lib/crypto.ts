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
