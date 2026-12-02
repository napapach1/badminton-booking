import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

const sha = (v: string) => createHash("sha256").update(v).digest("hex");

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
}

export function checkPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(":");
  return timingSafeEqual(scryptSync(password, salt, 64), Buffer.from(hash, "hex"));
}

export async function createSession(userId: number) {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await prisma.session.create({ data: { id: sha(token), userId, expiresAt } });
  (await cookies()).set("session", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    expires: expiresAt,
    path: "/",
  });
}

export async function getUser() {
  const token = (await cookies()).get("session")?.value;
  if (!token) return null;
  const session = await prisma.session.findUnique({
    where: { id: sha(token) },
    include: { user: true },
  });
  return session && session.expiresAt > new Date() ? session.user : null;
}

export async function destroySession() {
  const store = await cookies();
  const token = store.get("session")?.value;
  if (token) await prisma.session.deleteMany({ where: { id: sha(token) } });
  store.delete("session");
}