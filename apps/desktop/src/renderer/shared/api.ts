import type { PinguApi } from '@pingu/contracts';

declare global {
  interface Window {
    pingu: PinguApi;
  }
}

export const api = (): PinguApi => window.pingu;
