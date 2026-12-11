/** Design tokens (matching the admin dashboard and the web OrgProfile). */
export const C = {
  navy: '#0a1628',
  primary: '#185FA5',
  accent: '#378ADD',
  pageBg: '#eef2f8',
  border: '#e2e8f0',
  teal: '#0891b2',
  orange: '#ea580c',
  green: '#16a34a',
  red: '#dc2626',
  textPrimary: 'rgba(0,0,0,0.87)',
  textSecondary: 'rgba(0,0,0,0.6)',
  textDisabled: 'rgba(0,0,0,0.38)',
} as const;

/** `#rrggbb` + opacity → `rgba(...)`, like MUI's alpha(). */
export function alpha(hex: string, opacity: number): string {
  const n = parseInt(hex.replace('#', ''), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${opacity})`;
}

/** A file chosen on the device, ready to send in a FormData body. */
export type PickedFile = {
  uri: string;
  name: string;
  mimeType: string;
};

/** React Native's FormData takes `{ uri, name, type }` objects for files. */
export function appendFile(form: FormData, field: string, file: PickedFile) {
  form.append(field, { uri: file.uri, name: file.name, type: file.mimeType } as unknown as Blob);
}

/** Base64-encode text for the backend's x-r-* headers, exactly as the web does. */
export function encodeHeader(value: string): string {
  return btoa(value);
}

/** Decode an x-r-* header; returns null if it is missing or not valid base64. */
export function decodeHeader(value: string | undefined): string | null {
  if (!value) return null;
  try {
    return atob(value);
  } catch {
    return null;
  }
}
