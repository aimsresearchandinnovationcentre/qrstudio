import { and, desc, eq } from "drizzle-orm";
import { getDb } from "../../../db";
import { shortLinks } from "../../../db/schema";
import { isAccessUser, requireRole } from "../../authz";

const reserved=new Set(["api","admin","users","login","logout","signin","signup","q","s","links"]);
function validUrl(value:string){try{const url=new URL(value);return url.protocol==="http:"||url.protocol==="https:"}catch{return false}}
function cleanAlias(value:string){return value.trim().toLowerCase().replace(/[^a-z0-9-]+/g,"-").replace(/^-+|-+$/g,"").replace(/-+/g,"-")}
function randomAlias(){return crypto.randomUUID().replace(/-/g,"").slice(0,7)}

export async function GET(){const access=await requireRole("viewer");if(!isAccessUser(access))return access;const links=await getDb().select().from(shortLinks).orderBy(desc(shortLinks.createdAt));return Response.json({links})}
export async function POST(request:Request){const access=await requireRole("editor");if(!isAccessUser(access))return access;const body=await request.json() as {name?:string;destination?:string;alias?:string;expiresAt?:string};const name=body.name?.trim()||"",destination=body.destination?.trim()||"",slug=body.alias?cleanAlias(body.alias):randomAlias();if(!name||!validUrl(destination))return Response.json({error:"A name and valid http(s) destination are required"},{status:400});if(slug.length<3||slug.length>48||reserved.has(slug))return Response.json({error:"Alias must be 3–48 characters and is unavailable"},{status:400});const db=getDb();const [duplicate]=await db.select().from(shortLinks).where(and(eq(shortLinks.destination,destination),eq(shortLinks.active,true))).limit(1);if(duplicate)return Response.json({error:"An active short link already uses this destination",existing:duplicate},{status:409});try{const [link]=await db.insert(shortLinks).values({slug,name,destination,expiresAt:body.expiresAt||null,createdBy:access.email}).returning();return Response.json({link},{status:201})}catch{return Response.json({error:"That alias is already in use"},{status:409})}}
