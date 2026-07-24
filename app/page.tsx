import Studio from "./studio";
import { requireChatGPTUser } from "./chatgpt-auth";
import { getAccessUser } from "./authz";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "AIMS RIC QR",
  description: "Create and manage dynamic QR codes for AIMS Research & Innovation.",
};

export default async function Home() {
  await requireChatGPTUser("/");
  const user = await getAccessUser();
  if (!user) return <main className="access-page"><section className="access-card"><img src="/aims-ric-logo.png" alt="AIMS Research and Innovation"/><span className="access-icon">!</span><h1>Access not assigned</h1><p>Your credentials are valid, but an Administrator has not assigned you a role in AIMS RIC QR.</p><a className="btn ghost" href="/signout-with-chatgpt?return_to=/">Sign out</a></section></main>;
  return <><nav className="session-bar"><div><b>{user.name}</b><span>{user.role}</span></div><a href="/links">Short links</a>{user.role==="admin"&&<a href="/users">Manage users</a>}<a href="/signout-with-chatgpt?return_to=/">Sign out</a></nav><Studio currentUser={user} /></>;
}
