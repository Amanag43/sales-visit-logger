import { VisitLog } from '../types';

/**
 * Simulates a backend sync. 80% success rate to demonstrate retry logic.
 * Replace the body of `syncToBackend` with a real API call (e.g. Supabase/REST).
 */
export async function syncToBackend(visit: VisitLog): Promise<void> {
  // Simulate network latency
  await delay(800 + Math.random() * 1200);

  // 20% random failure to showcase retry UX
  if (Math.random() < 0.2) {
    throw new Error('Network error: failed to reach server (tap to retry)');
  }

  // ✅ Success — in a real app you'd POST/PUT to your API here:
  // await fetch('https://your-api.com/visits', {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
  //   body: JSON.stringify(visit),
  // });
}

function delay(ms: number): Promise<void> {
  return new Promise((res) => setTimeout(res, ms));
}
