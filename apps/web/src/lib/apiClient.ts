export function getApiBase(): string {
  if (typeof window !== 'undefined') {
    return process.env.NEXT_PUBLIC_API_URL || '';
  }
  return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
}

export async function apiFetch(path: string, init?: RequestInit) {
  const base = getApiBase();
  try {
    const res = await fetch(`${base}${path}`, init);
    return res;
  } catch {
    // Fallback to same-origin Next.js serverless route if standalone Express is offline
    return fetch(path, init);
  }
}
