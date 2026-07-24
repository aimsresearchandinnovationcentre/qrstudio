import { env } from "cloudflare:workers";
import { eq } from "drizzle-orm";
import { getDb } from "../db";
import { users } from "../db/schema";
import { getChatGPTUser } from "./chatgpt-auth";

export type Role = "admin" | "editor" | "viewer";
export type AccessUser = { email: string; name: string; role: Role };

const rank: Record<Role, number> = { viewer: 1, editor: 2, admin: 3 };

export async function getAccessUser(): Promise<AccessUser | null> {
  const identity = await getChatGPTUser();
  if (!identity) return null;
  const email = identity.email.trim().toLowerCase();
  const initialAdmin = String((env as unknown as Record<string, unknown>).INITIAL_ADMIN_EMAIL ?? "").trim().toLowerCase();
  if (initialAdmin && email === initialAdmin) {
    return { email, name: identity.displayName, role: "admin" };
  }
  const [record] = await getDb().select().from(users).where(eq(users.email, email)).limit(1);
  if (!record?.active) return null;
  return { email, name: record.name || identity.displayName, role: record.role as Role };
}

export async function requireRole(minimum: Role): Promise<AccessUser | Response> {
  const user = await getAccessUser();
  if (!user) return Response.json({ error: "Authentication required" }, { status: 401 });
  if (rank[user.role] < rank[minimum]) return Response.json({ error: "Insufficient permissions" }, { status: 403 });
  return user;
}

export function isAccessUser(value: AccessUser | Response): value is AccessUser {
  return !(value instanceof Response);
}
