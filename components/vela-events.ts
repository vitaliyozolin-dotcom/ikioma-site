type Params = Record<string, string | number>;
declare global {
  interface Window { ym?: (id: number, action: string, goal: string, params?: Params) => void }
}
export function track(name: string, params?: Params) {
  window.dispatchEvent(new CustomEvent("ikioma:goal", { detail: { name, params } }));
  // The head snippet queues API calls before the external script has loaded.
  try { window.ym?.(114376193, "reachGoal", name, params); } catch { /* Analytics must not interrupt a submission. */ }
}
