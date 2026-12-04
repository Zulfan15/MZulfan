/**
 * Cross-World JSON Clipboard Codec for Town Editor 6.0.
 * Allows copying selected buildings/props in one world (e.g. Town) and pasting
 * seamlessly into another world (e.g. Digimon / Kingdom / Sky Castle) via system
 * clipboard JSON or cross-tab localStorage mirror.
 */
import type { BuildingLayout } from '../townConfig';

export const EDITOR_CLIPBOARD_KIND = 'zulfan_town_clipboard_v1' as const;
export const EDITOR_CLIPBOARD_STORAGE_KEY = 'town:editor_clipboard_v1';

export interface ClipboardItemEntry {
  item: BuildingLayout;
  relX: number;
  relY: number;
}

export interface EditorClipboardPayload {
  kind: typeof EDITOR_CLIPBOARD_KIND;
  sourceWorld: string;
  copiedAt: number;
  items: ClipboardItemEntry[];
}

export function serializeEditorClipboard(
  items: readonly ClipboardItemEntry[],
  sourceWorld: string,
  copiedAt = Date.now()
): EditorClipboardPayload {
  return {
    kind: EDITOR_CLIPBOARD_KIND,
    sourceWorld,
    copiedAt,
    items: items.map((entry) => ({
      item: { ...entry.item },
      relX: Number.isFinite(entry.relX) ? Math.round(entry.relX) : 0,
      relY: Number.isFinite(entry.relY) ? Math.round(entry.relY) : 0,
    })),
  };
}

export function parseEditorClipboard(raw: string): EditorClipboardPayload | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed.startsWith('{')) return null;

  try {
    const parsed = JSON.parse(trimmed) as Partial<EditorClipboardPayload>;
    if (!parsed || parsed.kind !== EDITOR_CLIPBOARD_KIND || !Array.isArray(parsed.items)) {
      return null;
    }

    const validItems: ClipboardItemEntry[] = [];
    for (const entry of parsed.items) {
      if (!entry || !entry.item || typeof entry.item !== 'object') continue;
      const b = entry.item;
      if (
        typeof b.name !== 'string' ||
        typeof b.x !== 'number' ||
        typeof b.y !== 'number'
      ) {
        continue;
      }
      validItems.push({
        item: {
          ...b,
          w: Number.isFinite(b.w) && b.w > 0 ? Math.round(b.w) : 1,
          h: Number.isFinite(b.h) && b.h > 0 ? Math.round(b.h) : 1,
          locked: false,
          hidden: false,
        },
        relX: typeof entry.relX === 'number' && Number.isFinite(entry.relX) ? Math.round(entry.relX) : 0,
        relY: typeof entry.relY === 'number' && Number.isFinite(entry.relY) ? Math.round(entry.relY) : 0,
      });
    }

    if (validItems.length === 0) return null;
    return {
      kind: EDITOR_CLIPBOARD_KIND,
      sourceWorld: typeof parsed.sourceWorld === 'string' ? parsed.sourceWorld : 'town',
      copiedAt: typeof parsed.copiedAt === 'number' && Number.isFinite(parsed.copiedAt) ? parsed.copiedAt : 0,
      items: validItems,
    };
  } catch {
    return null;
  }
}
