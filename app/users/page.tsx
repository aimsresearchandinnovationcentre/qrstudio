import { redirect } from "next/navigation";
import { requireChatGPTUser } from "../chatgpt-auth";
import { getAccessUser } from "../authz";
import UsersManager from "./users-manager";

export const dynamic = "force-dynamic";

export default async function UsersPage(){
  await requireChatGPTUser("/users");
  const user=await getAccessUser();
  if(user?.role!=="admin")redirect("/");
  return <UsersManager currentUser={user}/>;
}
