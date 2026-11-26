// Local demo persistence. The rest of the app talks to `api.ts`, never to localStorage directly,
// so this module can later be swapped for a real backend client without touching screens.
import { useSyncExternalStore } from 'react';
import { createSeed, DB_VERSION } from './seed';
import type { AuthSession, DemoDB } from './types';

const DB_KEY = 'uplift-demo-db';
const SESSION_KEY = 'uplift-demo-session';

function safeRead<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}
function safeWrite(key: string, value: unknown) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or disabled: the demo keeps working in memory */
  }
}

let db: DemoDB = (() => {
  const stored = safeRead<DemoDB>(DB_KEY);
  if (stored && stored.version === DB_VERSION) return stored;
  const fresh = createSeed();
  safeWrite(DB_KEY, fresh);
  return fresh;
})();
let session: AuthSession | null = safeRead<AuthSession>(SESSION_KEY);

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function getDB(): DemoDB {
  return db;
}
export function updateDB(mutator: (draft: DemoDB) => void) {
  const draft = structuredClone(db);
  mutator(draft);
  db = draft;
  safeWrite(DB_KEY, db);
  emit();
}
export function resetDB() {
  db = createSeed();
  safeWrite(DB_KEY, db);
  emit();
}
export function useDB<T>(selector: (d: DemoDB) => T): T {
  return useSyncExternalStore(subscribe, () => selector(db));
}

export function getSession() {
  return session;
}
export function setSession(next: AuthSession | null) {
  session = next;
  safeWrite(SESSION_KEY, next);
  emit();
}
export function useSession() {
  return useSyncExternalStore(subscribe, () => session);
}

// Cross-tab consistency: another tab resetting or editing the demo updates this one.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === DB_KEY) {
      const next = safeRead<DemoDB>(DB_KEY);
      if (next) db = next;
      emit();
    }
    if (e.key === SESSION_KEY) {
      session = safeRead<AuthSession>(SESSION_KEY);
      emit();
    }
  });
}
