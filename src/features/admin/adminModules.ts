import type { SymbolViewProps } from 'expo-symbols';

/* ─── design tokens (same as the web AdminDashboard) ─────────── */
export const BP_NAVY = '#0a1628';
export const BP_PRIMARY = '#185FA5';
export const BP_ACCENT = '#378ADD';
export const BP_PAGE_BG = '#eef2f8';
export const BP_BORDER = '#e2e8f0';
export const BP_HEADING = '#16223f';
export const BP_MUTED = '#64748b';
export const BP_TOP_GRADIENT = ['#0a1628', '#185FA5', '#378ADD'] as const;
export const BP_TOP_GRADIENT_STOPS = [0, 0.55, 1] as const;

/** The web switches to its mobile layout at 600px. */
export const MOBILE_MAX_WIDTH = 600;

export type AdminModule = {
  _id: string;
  moduleName: string;
};

export type ModuleMeta = {
  icon: SymbolViewProps['name'];
  accent: string;
  /** Short label for the bottom navigation. */
  navLabel: string;
  /** Label on the home grid when it differs from the module name. */
  gridLabel?: string;
  desc: string;
};

/* ─── module metadata ────────────────────────────────────────── */
const icon = (ios: string, android: string): SymbolViewProps['name'] =>
  ({ ios, android, web: android }) as SymbolViewProps['name'];

export const MODULE_METADATA: Record<string, ModuleMeta> = {
  'organization-profile': {
    icon: icon('building.2.fill', 'domain'),
    accent: '#dc2626',
    navLabel: 'Org',
    desc: 'Update organization profile and settings',
  },
  'agent-assignment': {
    icon: icon('lock.shield.fill', 'security'),
    accent: '#7c3aed',
    navLabel: 'Access',
    desc: 'Manage user access and permissions',
  },
  billing: {
    icon: icon('creditcard.fill', 'payment'),
    accent: '#16a34a',
    navLabel: 'Billing',
    desc: 'View and manage billing information',
  },
  subscription: {
    icon: icon('arrow.triangle.2.circlepath', 'autorenew'),
    accent: '#0f766e',
    navLabel: 'Subscription',
    desc: 'Configure, assign and renew your agents',
  },
  roles: {
    icon: icon('person.text.rectangle.fill', 'badge'),
    accent: '#ea580c',
    navLabel: 'Roles',
    desc: 'Manage roles with department mapping',
  },
  departments: {
    icon: icon('rectangle.3.group.fill', 'account_tree'),
    accent: '#0891b2',
    navLabel: 'Depts',
    desc: 'Configure departments and reporting lines',
  },
  capabilities: {
    icon: icon('puzzlepiece.extension.fill', 'extension'),
    accent: '#16a34a',
    navLabel: 'Caps',
    desc: 'Feature toggles and custom capability groups',
  },
  routines: {
    icon: icon('calendar.badge.clock', 'event_repeat'),
    accent: '#0891b2',
    navLabel: 'Routines',
    gridLabel: 'Routines / Standard Operations',
    desc: 'Recurring tasks with frequency and schedule for agents',
  },
  processes: {
    icon: icon('point.3.connected.trianglepath.dotted', 'account_tree'),
    accent: '#0d9488',
    navLabel: 'Processes',
    desc: 'Link standard operations in order, so each finished step starts the next',
  },
  'kpi-templates': {
    icon: icon('scope', 'track_changes'),
    accent: '#185FA5',
    navLabel: 'KPIs',
    desc: 'Manage KPI templates, benchmarks, and target definitions',
  },
  'transaction-registers': {
    icon: icon('square.stack.3d.up', 'layers'),
    accent: '#0277bd',
    navLabel: 'Registers',
    desc: 'Manage transcation registers and schemas for data tracking',
  },
  'transcation-registers': {
    icon: icon('square.stack.3d.up', 'layers'),
    accent: '#0277bd',
    navLabel: 'Registers',
    desc: 'Manage transcation registers and schemas for data tracking',
  },
  'agent-configuration': {
    icon: icon('cpu', 'smart_toy'),
    accent: '#185FA5',
    navLabel: 'Config',
    desc: 'Configure agent roles, departments, routines and capabilities',
  },
  templates: {
    icon: icon('doc.text', 'description'),
    accent: '#2563eb',
    navLabel: 'Templates',
    gridLabel: 'Template Document',
    desc: "Upload and manage your organization's template files",
  },
  'referral-rewards': {
    icon: icon('gift.fill', 'card_giftcard'),
    accent: '#16a34a',
    navLabel: 'Rewards',
    gridLabel: 'Referral Rewards',
    desc: 'Track coins earned from organizations you referred',
  },
  'help-support': {
    icon: icon('headphones', 'support_agent'),
    accent: '#db2777',
    navLabel: 'Help',
    gridLabel: 'Help & Support',
    desc: 'Raise a support ticket and track its progress',
  },
  'document-standards': {
    icon: icon('doc.richtext', 'article'),
    accent: '#4f46e5',
    navLabel: 'Doc Std',
    gridLabel: 'Document Standards',
    desc: 'Company document look and org-wide template approvals',
  },
  'document-space': {
    icon: icon('doc.richtext', 'article'),
    accent: '#4f46e5',
    navLabel: 'Doc Space',
    gridLabel: 'Document Space',
    desc: 'Company document look and org-wide template approvals',
  },
};

export const FALLBACK_COLORS = ['#2563eb', '#0891b2', '#7c3aed', '#16a34a', '#ea580c', '#0f766e', '#dc2626'];

export const DEFAULT_MODULE_ICON: SymbolViewProps['name'] = icon('building.2.fill', 'domain');

const ALL_MODULES: AdminModule[] = [
  { _id: 'local-org-profile', moduleName: 'Organization Profile' },
  { _id: 'local-departments', moduleName: 'Departments' },
  { _id: 'local-routines', moduleName: 'Routines' },
  { _id: 'local-processes', moduleName: 'Processes' },
  { _id: 'local-kpi-templates', moduleName: 'KPI Templates' },
  { _id: 'local-transaction-registers', moduleName: 'Transcation Registers' },
  { _id: 'local-roles', moduleName: 'Roles' },
  { _id: 'local-capabilities', moduleName: 'Capabilities' },
  { _id: 'local-billing', moduleName: 'Billing' },
  { _id: 'local-subscription', moduleName: 'Subscription' },
  { _id: 'local-referral-rewards', moduleName: 'Referral Rewards' },
  { _id: 'local-help-support', moduleName: 'Help & Support' },
];

/** Same switch as the web's VITE_DOC_INTEL_ENABLED. */
export const isDocIntelEnabled = () => process.env.EXPO_PUBLIC_DOC_INTEL_ENABLED === 'true';

// Document Intelligence's admin module, shown after Capabilities when the
// feature is switched on for this build.
const DOCUMENT_SPACE_MODULE: AdminModule = { _id: 'local-document-space', moduleName: 'Document Space' };

/** Modules shown on the admin home, in order. */
export const ADMIN_MODULES: AdminModule[] = (() => {
  if (!isDocIntelEnabled()) return ALL_MODULES;
  const at = ALL_MODULES.findIndex((m) => m._id === 'local-capabilities') + 1;
  return [...ALL_MODULES.slice(0, at), DOCUMENT_SPACE_MODULE, ...ALL_MODULES.slice(at)];
})();

/** Number of modules shown directly in the bottom nav (the rest go in "More"). */
export const BOTTOM_NAV_VISIBLE = 4;

/* ─── helpers ────────────────────────────────────────────────── */
export function moduleNameToPath(name: string): string {
  if (!name) return '';
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

/** Metadata for a module, with the web's fallbacks for modules that have none. */
export function moduleMeta(module: AdminModule, index: number) {
  const key = moduleNameToPath(module.moduleName);
  const meta = MODULE_METADATA[key];
  return {
    key,
    icon: meta?.icon ?? DEFAULT_MODULE_ICON,
    accent: meta?.accent ?? FALLBACK_COLORS[index % FALLBACK_COLORS.length],
    navLabel: meta?.navLabel ?? module.moduleName.split(' ')[0],
    label: meta?.gridLabel ?? module.moduleName,
    desc: meta?.desc ?? `Manage ${module.moduleName}`,
  };
}

/** Grid / breadcrumb label for the page key, or an empty string. */
export function activeLabelFor(currentPage: string): string {
  const module = ADMIN_MODULES.find((m) => moduleNameToPath(m.moduleName) === currentPage);
  if (!module) return '';
  return MODULE_METADATA[currentPage]?.gridLabel ?? module.moduleName;
}
