import { desc } from "drizzle-orm";
import { getDb } from "../../../db";
import { qrCodes } from "../../../db/schema";
import { isAccessUser, requireRole } from "../../authz";

export async function GET(){const access=await requireRole("viewer");if(!isAccessUser(access))return access;const codes=await getDb().select().from(qrCodes).orderBy(desc(qrCodes.createdAt));return Response.json({codes})}
export async function POST(request:Request){const access=await requireRole("editor");if(!isAccessUser(access))return access;const body=await request.json() as {name?:string;type?:string;data?:Record<string,string>};if(!body.name?.trim()||!body.type||!body.data)return Response.json({error:"Missing fields"},{status:400});const slug=`${body.name.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,28)||"code"}-${crypto.randomUUID().slice(0,6)}`;const [code]=await getDb().insert(qrCodes).values({slug,name:body.name.trim(),type:body.type,data:JSON.stringify(body.data)}).returning();return Response.json({code},{status:201})}
