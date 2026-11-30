import { authenticatedUser } from "../_lib/authSession.server";
import { directIdentity } from "../_lib/testAccounts/directAuth.server";

function adminIds() {
  return (process.env.RV_CONTROLCENTER_ADMIN_USER_IDS ?? "").toLowerCase().split(/[,\s]+/).filter(Boolean);
}

type Account = { id: string; email_confirmed_at?: string; is_anonymous?: boolean } | null;

function verifiedAccount(user: Account): user is NonNullable<Account> {
  return Boolean(user && !user.is_anonymous && user.email_confirmed_at);
}

export function isControlcenterAdmin(user: Account) {
  return verifiedAccount(user) && adminIds().includes(user.id.toLowerCase());
}

export async function controlcenterAccess(request: Request) {
  const admins = adminIds();
  if (!admins.length) return "unavailable";
  const bearer = request.headers.get("authorization");
  if (bearer) {
    const identity = await directIdentity(bearer);
    if (!identity) return "login";
    return admins.includes(identity.userId.toLowerCase()) ? "allowed" : "denied";
  }
  const user = request.headers.has("cookie") ? await authenticatedUser() : null;
  if (!verifiedAccount(user)) return "login";
  return admins.includes(user.id.toLowerCase()) ? "allowed" : "denied";
}
