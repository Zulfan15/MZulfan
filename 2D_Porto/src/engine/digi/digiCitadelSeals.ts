export type DigiCitadelSealId =
  | 'inferno-citadel'
  | 'zephyr-citadel'
  | 'frost-citadel'
  | 'celestia-citadel';

const STORAGE_KEY = 'digi:citadel-seals-v1';

const VALID_SEALS = new Set<DigiCitadelSealId>([
  'inferno-citadel',
  'zephyr-citadel',
  'frost-citadel',
  'celestia-citadel',
]);

export function getUnlockedCitadelSeals(): Set<DigiCitadelSealId> {
  const result = new Set<DigiCitadelSealId>();
  if (typeof window === 'undefined' || !window.localStorage) {
    return result;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return result;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return result;
    for (const item of parsed) {
      if (typeof item === 'string' && VALID_SEALS.has(item as DigiCitadelSealId)) {
        result.add(item as DigiCitadelSealId);
      }
    }
  } catch {
    return result;
  }
  return result;
}

export function isCitadelSealUnlocked(id: DigiCitadelSealId): boolean {
  return getUnlockedCitadelSeals().has(id);
}

export function unlockCitadelSeal(id: DigiCitadelSealId): boolean {
  if (!VALID_SEALS.has(id)) return false;
  const current = getUnlockedCitadelSeals();
  const alreadyUnlocked = current.has(id);
  current.add(id);
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...current]));
    } catch {
      return !alreadyUnlocked;
    }
  }
  return !alreadyUnlocked;
}
