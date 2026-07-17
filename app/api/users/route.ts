import { asc, eq, sql } from "drizzle-orm";
import { getDb } from "../../../db";
import { users } from "../../../db/schema";
import { isAccessUser, requireRole, type Role } from "../../authz";

const roles = new Set<Role>(["admin", "editor", "viewer"]);

export async function GET(){const access=await requireRole("admin");if(!isAccessUser(access))return access;const rows=await getDb().select().from(users).orderBy(asc(users.name),asc(users.email));return Response.json({users:rows})}
export async function POST(request:Request){const access=await requireRole("admin");if(!isAccessUser(access))return access;const body=await request.json() as {email?:string;name?:string;role?:Role};const email=body.email?.trim().toLowerCase()||"";if(!email.includes("@")||!body.role||!roles.has(body.role))return Response.json({error:"Valid email and role are required"},{status:400});const [record]=await getDb().insert(users).values({email,name:body.name?.trim()||"",role:body.role}).onConflictDoUpdate({target:users.email,set:{name:body.name?.trim()||"",role:body.role,active:true,updatedAt:sql`CURRENT_TIMESTAMP`}}).returning();return Response.json({user:record},{status:201})}
export async function PUT(request:Request){const access=await requireRole("admin");if(!isAccessUser(access))return access;const body=await request.json() as {id?:number;name?:string;role?:Role;active?:boolean};if(!body.id||!body.role||!roles.has(body.role))return Response.json({error:"Valid user and role are required"},{status:400});const [record]=await getDb().update(users).set({name:body.name?.trim()||"",role:body.role,active:body.active!==false,updatedAt:sql`CURRENT_TIMESTAMP`}).where(eq(users.id,body.id)).returning();return record?Response.json({user:record}):Response.json({error:"Not found"},{status:404})}
