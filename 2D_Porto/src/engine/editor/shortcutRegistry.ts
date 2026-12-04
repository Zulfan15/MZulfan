/**
 * Centralized Keyboard & Pointer Shortcut Registry for Town Editor 6.0.
 * Single source of truth used both to drive UI cheat-sheets and validate shortcuts in tests.
 */

export type ShortcutGroupId = 'workspace' | 'object' | 'paint';

export interface EditorShortcutDef {
  id: string;
  group: ShortcutGroupId;
  label: string;
  keys: string;
  keyCodes?: readonly string[];
  ctrlOrMeta?: boolean;
  shift?: boolean;
  plainKey?: boolean;
}

export interface EditorShortcutGroupMeta {
  id: ShortcutGroupId;
  title: string;
  accentClass: string;
}

export const EDITOR_SHORTCUT_GROUPS: readonly EditorShortcutGroupMeta[] = [
  { id: 'workspace', title: '🧭 Navigation, History & File', accentClass: 'text-sky-300' },
  { id: 'object', title: '🖐️ Objects & Properties', accentClass: 'text-amber-300' },
  { id: 'paint', title: '🖌️ Tile Brushes & Diagnostics', accentClass: 'text-emerald-300' },
];

export const EDITOR_SHORTCUTS: readonly EditorShortcutDef[] = [
  // Workspace & History
  { id: 'undo', group: 'workspace', label: 'Undo (Revert Action)', keys: 'Ctrl+Z', keyCodes: ['z'], ctrlOrMeta: true, shift: false },
  { id: 'redo', group: 'workspace', label: 'Redo (Reapply Action)', keys: 'Ctrl+Y / Ctrl+Shift+Z', keyCodes: ['y', 'z'], ctrlOrMeta: true },
  { id: 'pan_zoom', group: 'workspace', label: 'Pan & Pinch-Zoom Camera', keys: 'Space+Drag / 2 Fingers' },
  { id: 'zen', group: 'workspace', label: 'Canvas Zen Mode', keys: 'Tab', keyCodes: ['Tab'] },
  { id: 'playtest', group: 'workspace', label: 'Playtest at Cursor Position', keys: 'P', keyCodes: ['p'], plainKey: true },
  { id: 'grid', group: 'workspace', label: 'Toggle 16px Grid', keys: 'G', keyCodes: ['g'], plainKey: true },
  { id: 'diff', group: 'workspace', label: 'Visual Diff Map', keys: 'D', keyCodes: ['d'], plainKey: true },
  { id: 'save', group: 'workspace', label: 'Save to JSON File', keys: 'Ctrl+S', keyCodes: ['s'], ctrlOrMeta: true },
  { id: 'catalog', group: 'workspace', label: 'Open Object Catalog', keys: 'Ctrl+K', keyCodes: ['k'], ctrlOrMeta: true },
  { id: 'shortcuts_help', group: 'workspace', label: 'Shortcuts Guide', keys: '?', keyCodes: ['?'] },

  // Objects & Properties
  { id: 'select_tool', group: 'object', label: 'Select & Move Tool', keys: 'V / M', keyCodes: ['v', 'm'], plainKey: true },
  { id: 'marquee', group: 'object', label: 'Marquee Multi-Select Box', keys: 'Shift + Drag' },
  { id: 'duplicate', group: 'object', label: 'Duplicate Selected Object', keys: 'Ctrl+D / Alt+Drag', keyCodes: ['d'], ctrlOrMeta: true },
  { id: 'copy', group: 'object', label: 'Copy (Cross-World JSON)', keys: 'Ctrl+C', keyCodes: ['c'], ctrlOrMeta: true },
  { id: 'paste', group: 'object', label: 'Paste at Cursor (Cross-World)', keys: 'Ctrl+V', keyCodes: ['v'], ctrlOrMeta: true },
  { id: 'nudge', group: 'object', label: 'Precision Nudge 1 Tile', keys: '↑ ↓ ← →', keyCodes: ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'] },
  { id: 'rotate', group: 'object', label: 'Rotate Left / Right', keys: 'Q / R', keyCodes: ['q', 'r'], plainKey: true },
  { id: 'delete', group: 'object', label: 'Delete Object / Fence', keys: 'Del / Backspace / X', keyCodes: ['Delete', 'Backspace', 'x'] },
  { id: 'lock_layer', group: 'object', label: 'Lock / Layer Down-Up', keys: 'K / [ ]', keyCodes: ['k', '[', ']'], plainKey: true },
  { id: 'context_menu', group: 'object', label: 'Canvas Context Menu', keys: 'Right Click' },
  { id: 'apply_cancel', group: 'object', label: 'Done / Cancel Transform', keys: 'Enter / Esc', keyCodes: ['Enter', 'Escape'] },

  // Paint & Diagnostic Tools
  { id: 'brush_size', group: 'paint', label: 'Brush Size 1×1, 2×2, 3×3', keys: '1 / 2 / 3', keyCodes: ['1', '2', '3'] },
  { id: 'line_rect', group: 'paint', label: 'Straight Line / Rectangle Tool', keys: 'L / R', keyCodes: ['l', 'r'], plainKey: true },
  { id: 'bucket', group: 'paint', label: 'Flood Fill Bucket', keys: 'B', keyCodes: ['b'], plainKey: true },
  { id: 'eyedropper', group: 'paint', label: 'Tile / Object Eyedropper', keys: 'I / Alt+Click', keyCodes: ['i'], plainKey: true },
  { id: 'collision', group: 'paint', label: 'Collision Overlay & Override', keys: 'C', keyCodes: ['c'], plainKey: true },
];
