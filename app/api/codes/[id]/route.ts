import { eq, sql } from "drizzle-orm";
import { getDb } from "../../../../db";
import { qrCodes } from "../../../../db/schema";
import { isAccessUser, requireRole } from "../../../authz";

export async function PUT(request:Request,{params}:{params:Promise<{id:string}>}){const access=await requireRole("editor");if(!isAccessUser(access))return access;const {id}=await params;const body=await request.json() as {name?:string;type?:string;data?:Record<string,string>;active?:boolean};const values:Record<string,unknown>={updatedAt:sql`CURRENT_TIMESTAMP`};if(body.name!==undefined)values.name=body.name.trim();if(body.type!==undefined)values.type=body.type;if(body.data!==undefined)values.data=JSON.stringify(body.data);if(body.active!==undefined)values.active=body.active;const [code]=await getDb().update(qrCodes).set(values).where(eq(qrCodes.id,Number(id))).returning();return code?Response.json({code}):Response.json({error:"Not found"},{status:404})}
export async function DELETE(_:Request,{params}:{params:Promise<{id:string}>}){const access=await requireRole("editor");if(!isAccessUser(access))return access;const {id}=await params;await getDb().delete(qrCodes).where(eq(qrCodes.id,Number(id)));return new Response(null,{status:204})}
