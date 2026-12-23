import { join } from 'node:path';
import { nativeImage, Tray } from 'electron';

export type TrayState = 'idle' | 'active' | 'attention';

// All icons are template images (their names end in "Template"), so macOS
// tints them to match the menu bar. That keeps the icon visible on both light
// and dark menu bars — unlike per-tone icons, which break here because the app
// forces nativeTheme to dark and so always reports shouldUseDarkColors = true.
export function trayIconPath(iconsDir: string, state: TrayState): string {
  if (state === 'attention') return join(iconsDir, 'trayAttentionTemplate.png');
  return join(iconsDir, 'trayTemplate.png');
}

export class AppTray {
  private readonly tray: Tray;
  private state: TrayState = 'idle';

  constructor(
    private readonly iconsDir: string,
    onClick: (bounds: Electron.Rectangle) => void,
  ) {
    this.tray = new Tray(this.icon());
    this.tray.setToolTip('Pingu');
    this.tray.on('click', () => onClick(this.tray.getBounds()));
  }

  setState(state: TrayState): void {
    if (state === this.state) return;
    this.state = state;
    this.tray.setImage(this.icon());
  }

  private icon() {
    return nativeImage.createFromPath(trayIconPath(this.iconsDir, this.state));
  }
}
