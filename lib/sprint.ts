export const SPRINT_POLICY_VERSION = 'founding-2026-11-28';
export const DEMO_DIRECTIONS = ['undecided', 'sora', 'form', 'cedar', 'field', 'folio'] as const;
export const GOALS = ['Get more enquiries', 'Launch a product', 'Promote an offer'] as const;

// Weekly Sunday 23:59:59.999 UTC, shared by display and server submissions.
// The deadline never resets on refresh or from a browser cookie.
export function getSprintWindow(now = new Date()) {
  const days = (8 - now.getUTCDay()) % 7 || 7;
  const monday = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + days);
  const cutoff = new Date(monday - 1);
  const targetLaunch = new Date(cutoff.getTime() + 7 * 86400000);
  return { cutoff: cutoff.toISOString(), targetLaunch: targetLaunch.toISOString(), intakeId: cutoff.toISOString().slice(0, 10), timezone: 'UTC' };
}

export type LaunchBrief = { name: string; brand: string; email: string; goal: string; idea: string; direction: string; pageType: string; consent: true; requestId: string; attribution: Record<string, string> };
export function validateBrief(input: unknown): { data: LaunchBrief; error?: never } | { error: string; data?: never } {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return { error: 'Please send a valid project brief.' };
  const body = input as Record<string, unknown>;
  const str = (key: string) => typeof body[key] === 'string' ? (body[key] as string).trim() : '';
  if (str('company_fax')) return { error: 'Please leave the extra company field empty.' };
  if (!str('name') || str('name').length > 80) return { error: 'Please enter your name (up to 80 characters).' };
  if (!str('brand') || str('brand').length > 100) return { error: 'Please enter your business name (up to 100 characters).' };
  const email = str('email');
  if (email.length > 160 || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)) return { error: 'Please enter a valid email address.' };
  if (!GOALS.includes(str('goal') as typeof GOALS[number])) return { error: 'Please choose the main goal for your page.' };
  const direction = str('direction') || 'undecided';
  const pageType = str('pageType') || 'landing';
  if (!DEMO_DIRECTIONS.includes(direction as typeof DEMO_DIRECTIONS[number])) return { error: 'Please select one of our demo directions.' };
  if (!['homepage', 'landing'].includes(pageType)) return { error: 'Please choose a homepage or landing page.' };
  if (str('idea').length < 15 || str('idea').length > 1500) return { error: 'Describe your offer in 15–1,500 characters.' };
  if (body.consent !== true && body.consent !== 'yes') return { error: 'Please confirm that we may contact you about this project.' };
  const requestId = str('requestId');
  if (requestId && !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(requestId)) return { error: 'Please reload the form and try again.' };
  const attribution: Record<string, string> = {};
  const raw = body.attribution;
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    for (const key of ['source', 'medium', 'campaign', 'content', 'landing']) {
      const val = (raw as Record<string, unknown>)[key];
      if (typeof val === 'string') attribution[key] = val.slice(0, 200);
    }
  }
  return { data: { name: str('name'), brand: str('brand'), email, goal: str('goal'), idea: str('idea'), direction, pageType, consent: true, requestId, attribution } };
}

export function escapeTelegram(value: string) { return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

export async function deliverBrief(save: () => Promise<'saved' | 'duplicate'>, notify: () => Promise<boolean>) {
  let saved = false;
  try { const result = await save(); saved = true; if (result === 'duplicate') return { accepted: true, saved: true, notified: false, duplicate: true }; } catch { /* A notification is the fallback delivery path. */ }
  let notified = false;
  try { notified = await notify(); } catch { /* Fail honestly when both paths fail. */ }
  return { accepted: saved || notified, saved, notified, duplicate: false };
}
