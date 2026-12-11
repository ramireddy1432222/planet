/**
 * The signed-in user, as returned by POST /auth/login (the web keeps it in AuthContext).
 * The backend's session itself lives in the access_token / refresh_token cookies,
 * which the native networking layer stores and sends back on every request.
 * This copy is in memory only: it is cleared when the app restarts.
 */
export type LoginTenant = { _id?: string; orgName?: string };

export type LoginUser = {
  _id?: string;
  userName?: string;
  orgEmail?: string;
  role?: string;
  tenantId?: string;
  currentTenant?: LoginTenant;
  [key: string]: unknown;
};

let currentUser: LoginUser | null = null;
let currentTenantId: string | null = null;

export function setSession(user: LoginUser, tenantId: string) {
  currentUser = user;
  currentTenantId = tenantId;
}

export function clearSession() {
  currentUser = null;
  currentTenantId = null;
}

export function getSessionUser(): LoginUser | null {
  return currentUser;
}

export function getSessionTenantId(): string | null {
  return currentTenantId;
}
