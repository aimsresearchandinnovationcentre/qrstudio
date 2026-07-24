import { eq, sql } from "drizzle-orm";
import { getDb } from "../../../../db";
import { shortLinks } from "../../../../db/schema";
import { isAccessUser, requireRole } from "../../../authz";

function validUrl(value:string){try{const url=new URL(value);return url.protocol==="http:"||url.protocol==="https:"}catch{return false}}
export async function PUT(request:Request,{params}:{params:Promise<{id:string}>}){const access=await requireRole("editor");if(!isAccessUser(access))return access;const {id}=await params;const body=await request.json() as {name?:string;destination?:string;active?:boolean;expiresAt?:string|null};if(body.destination!==undefined&&!validUrl(body.destination))return Response.json({error:"A valid http(s) destination is required"},{status:400});const values:Record<string,unknown>={updatedAt:sql`CURRENT_TIMESTAMP`};if(body.name!==undefined)values.name=body.name.trim();if(body.destination!==undefined)values.destination=body.destination.trim();if(body.active!==undefined)values.active=body.active;if(body.expiresAt!==undefined)values.expiresAt=body.expiresAt||null;const [link]=await getDb().update(shortLinks).set(values).where(eq(shortLinks.id,Number(id))).returning();return link?Response.json({link}):Response.json({error:"Not found"},{status:404})}
export async function DELETE(_:Request,{params}:{params:Promise<{id:string}>}){const access=await requireRole("editor");if(!isAccessUser(access))return access;const {id}=await params;await getDb().delete(shortLinks).where(eq(shortLinks.id,Number(id)));return new Response(null,{status:204})}
