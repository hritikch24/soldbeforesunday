// ─────────────────────────────────────────────
// SINGLE PLACE TO REBRAND before launch.
// Domain: soldbeforesunday.com
// ─────────────────────────────────────────────
export const SITE_NAME = 'Sold Before Sunday';
export const SITE_URL = 'https://www.soldbeforesunday.com';

// ── In-code configuration (no env vars needed) ─────────────
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? ''; // GA4 Measurement ID e.g. 'G-XXXXXXXXXX' (empty = analytics off)
// Google Ads conversion tracking. Get both from Ads > Goals > Conversions >
// your Lead conversion > Tag setup. Empty = ads tracking off.
export const GOOGLE_ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID ?? '';
export const ADS_LEAD_LABEL = process.env.NEXT_PUBLIC_ADS_LEAD_LABEL ?? ''; // e.g. 'AbCdEfGhIj0KLMNO' (conversion label only)
export const GSC_VERIFICATION = process.env.NEXT_PUBLIC_GSC_VERIFICATION ?? ''; // Google Search Console HTML-tag token
export const ADMIN_KEY = process.env.ADMIN_KEY ?? ''; // Server-only; admin routes fail closed when unset.
export const CONTACT_EMAIL = 'support@soldbeforesunday.com'; // support inbox (privacy, footer, contact page)
// Phone/WhatsApp for enquiries. Leave PHONE empty ('') to hide all call/WhatsApp
// buttons site-wide; fill both to activate them everywhere at once.
export const PHONE = '+17738708925';
export const PHONE_DISPLAY = '+1 773 870 8925';
export const WHATSAPP = '17738708925';

// Env vars actually required at runtime (set in Vercel):
// DATABASE_URL and/or TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID
