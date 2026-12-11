import type { LovLists } from '@/context/LovContext';

/**
 * List of Values used by the app until they are loaded from the backend.
 * Order matters: it is the order shown in the dropdowns.
 */
export const DEFAULT_LOV_LISTS: LovLists = {
  COUNTRY: [
    { code: 'India', label: 'India' },
    { code: 'United States', label: 'United States' },
    { code: 'United Kingdom', label: 'United Kingdom' },
    { code: 'Singapore', label: 'Singapore' },
    { code: 'Australia', label: 'Australia' },
    { code: 'Germany', label: 'Germany' },
    { code: 'Canada', label: 'Canada' },
    { code: 'United Arab Emirates', label: 'United Arab Emirates' },
  ],
  INDUSTRY: [
    { code: 'Information Technology', label: 'Information Technology' },
    { code: 'Finance', label: 'Finance' },
    { code: 'Healthcare', label: 'Healthcare' },
    { code: 'Manufacturing', label: 'Manufacturing' },
    { code: 'Retail', label: 'Retail' },
    { code: 'Education', label: 'Education' },
    { code: 'Telecommunication', label: 'Telecommunication' },
    { code: 'Energy', label: 'Energy' },
  ],
};
