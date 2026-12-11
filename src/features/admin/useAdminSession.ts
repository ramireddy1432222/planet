export type AdminOrganization = {
  _id: string;
  orgName?: string;
  name?: string;
};

/** What the admin panel shows about the signed-in user (from the web's useAuth / profile queries). */
export type AdminSession = {
  userName: string;
  profileImage: string;
  organizations: AdminOrganization[];
  currentOrg: AdminOrganization | null;
};

// Fixed organization until login provides the real list and current organization.
const DEFAULT_ORG: AdminOrganization = { _id: 'botsplanet-developers', orgName: 'Botsplanet Developers' };

const EMPTY_SESSION: AdminSession = {
  userName: '',
  profileImage: '',
  organizations: [DEFAULT_ORG],
  currentOrg: DEFAULT_ORG,
};

/**
 * The signed-in admin's details. Login, the profile query and the wallet are not
 * connected in the mobile app yet, so this returns fixed values; replace them with
 * the real data once login is connected.
 */
export function useAdminSession(): AdminSession {
  return EMPTY_SESSION;
}
