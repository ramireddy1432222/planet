import { createContext, useCallback, useContext, type ReactNode } from 'react';

/** One entry of a List of Values (for example a country or an industry). */
export type LovValue = {
  code: string;
  label: string;
};

/** Lists keyed by their type, for example `COUNTRY` or `INDUSTRY`. */
export type LovLists = Record<string, LovValue[]>;

const EMPTY: LovValue[] = [];

const LovContext = createContext<LovLists>({});

/**
 * Provides List of Values data to the app. The caller supplies the lists;
 * this provider does not fetch anything itself.
 */
export function LovProvider({ lists, children }: { lists: LovLists; children: ReactNode }) {
  return <LovContext.Provider value={lists}>{children}</LovContext.Provider>;
}

/** All values of one list, or an empty array if the list is not loaded. */
export function useLov(type: string): LovValue[] {
  return useContext(LovContext)[type] ?? EMPTY;
}

/** Returns a function that finds a value by list type and code. */
export function useLovLookup(): (type: string, code: string) => LovValue | undefined {
  const lists = useContext(LovContext);
  return useCallback(
    (type: string, code: string) => lists[type]?.find((v) => v.code === code),
    [lists],
  );
}
