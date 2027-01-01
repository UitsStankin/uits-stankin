import { preloadInBackground, takePreloads, type Audience } from '@shared/lib/preloadable';

const START_DELAY = 500;
const BATCH = 4;

export function warmUp(audience: Audience): () => void {
  let isStopped = false;

  async function run() {
    await pause(START_DELAY);

    while (!isStopped) {
      const batch = takePreloads(audience, BATCH);
      if (batch.length === 0) return;

      const results = await Promise.all(batch.map(preloadInBackground));
      if (results.includes(false)) return;

      await whenIdle();
    }
  }

  if (!savesTraffic()) void run();

  return () => {
    isStopped = true;
  };
}

function savesTraffic(): boolean {
  return (navigator as { connection?: { saveData?: boolean } }).connection?.saveData === true;
}

function pause(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function whenIdle(): Promise<void> {
  if (typeof window.requestIdleCallback !== 'function') return pause(50);

  return new Promise((resolve) => window.requestIdleCallback(() => resolve(), { timeout: 1000 }));
}
