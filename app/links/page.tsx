import { redirect } from "next/navigation";
import { requireChatGPTUser } from "../chatgpt-auth";
import { getAccessUser } from "../authz";
import LinksManager from "./links-manager";

export const dynamic="force-dynamic";
export default async function LinksPage(){await requireChatGPTUser("/links");const user=await getAccessUser();if(!user)redirect("/");return <LinksManager currentUser={user}/>}
