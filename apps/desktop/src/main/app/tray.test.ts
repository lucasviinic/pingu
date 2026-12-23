import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { trayIconPath } from './tray';

const iconsDir = '/fake/icons';

describe('trayIconPath', () => {
  it('selects trayTemplate for idle and active states', () => {
    expect(trayIconPath(iconsDir, 'idle')).toBe(join(iconsDir, 'trayTemplate.png'));
    expect(trayIconPath(iconsDir, 'active')).toBe(join(iconsDir, 'trayTemplate.png'));
  });

  it('selects the attention template for attention state', () => {
    expect(trayIconPath(iconsDir, 'attention')).toBe(join(iconsDir, 'trayAttentionTemplate.png'));
  });

  it('only ever uses template images so the menu bar can tint them', () => {
    for (const state of ['idle', 'active', 'attention'] as const) {
      expect(trayIconPath(iconsDir, state)).toContain('Template');
    }
  });
});
