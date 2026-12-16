import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  OWNER_EMAIL,
} from '../firebase';

const SESSION_KEY = 'sk_portfolio_session_id_v1';
const LOGGED_KEY = 'sk_portfolio_visit_logged_v1';
const VISITS_COLLECTION = 'portfolio_visits';

function sanitizeId(raw: string, fallback: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  if (cleaned.length >= 8) return cleaned;
  return fallback;
}

function generateSafeId(prefix: string): string {
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/[^a-zA-Z0-9]/g, '')
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
  return sanitizeId(`${prefix}_${randomPart}`, `${prefix}_12345678`);
}

function getSessionId(): string {
  try {
    const existing = window.sessionStorage.getItem(SESSION_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) {
      return existing;
    }
    const created = generateSafeId('sess');
    window.sessionStorage.setItem(SESSION_KEY, created);
    return created;
  } catch {
    return generateSafeId('sess');
  }
}

function detectDeviceType(): 'Desktop' | 'Mobile' | 'Tablet' | 'Unknown' {
  if (typeof navigator === 'undefined') return 'Unknown';
  const ua = navigator.userAgent || '';
  if (/iPad|Tablet|PlayBook|Silk|(android(?!.*mobi))/i.test(ua)) return 'Tablet';
  if (/Mobile|Android|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua)) return 'Mobile';
  return 'Desktop';
}

function detectBrowser(): string {
  if (typeof navigator === 'undefined') return 'Unknown';
  const ua = navigator.userAgent || '';
  if (/Edg\//i.test(ua)) return 'Microsoft Edge';
  if (/OPR\//i.test(ua) || /Opera/i.test(ua)) return 'Opera';
  if (/Chrome\//i.test(ua) && !/Edg\//i.test(ua)) return 'Google Chrome';
  if (/Firefox\//i.test(ua)) return 'Mozilla Firefox';
  if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) return 'Safari';
  return 'Web Browser';
}

function detectOs(): string {
  if (typeof navigator === 'undefined') return 'Unknown';
  const ua = navigator.userAgent || '';
  if (/Windows/i.test(ua)) return 'Windows';
  if (/Mac OS X|Macintosh/i.test(ua) && !/iPhone|iPad|iPod/i.test(ua)) return 'macOS';
  if (/Android/i.test(ua)) return 'Android';
  if (/iPhone|iPad|iPod/i.test(ua)) return 'iOS';
  if (/Linux/i.test(ua)) return 'Linux';
  return 'Other OS';
}

function getReferrerLabel(): string {
  if (typeof document === 'undefined' || !document.referrer) return 'Direct';
  try {
    const url = new URL(document.referrer);
    if (url.hostname === window.location.hostname) return 'Internal';
    return url.hostname.slice(0, 240);
  } catch {
    return document.referrer.slice(0, 240) || 'Direct';
  }
}

function getTimezone(): string {
  try {
    return (Intl.DateTimeFormat().resolvedOptions().timeZone || 'Unknown').slice(0, 80);
  } catch {
    return 'Unknown';
  }
}

async function resolveLocationSummary(timezone: string): Promise<string> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 1800);
  try {
    const res = await fetch('https://ipapi.co/json/', {
      signal: controller.signal,
    });
    window.clearTimeout(timeoutId);
    if (!res.ok) return timezone;
    const data = (await res.json()) as {
      city?: string;
      region?: string;
      country_name?: string;
    };
    const parts = [data.city, data.region, data.country_name]
      .map((item) => (typeof item === 'string' ? item.trim() : ''))
      .filter(Boolean);
    if (parts.length > 0) {
      return parts.join(', ').slice(0, 140);
    }
    return timezone;
  } catch {
    window.clearTimeout(timeoutId);
    return timezone;
  }
}

function clip(value: string, max: number): string {
  return String(value || '').trim().slice(0, max);
}

export async function logPortfolioVisit(): Promise<void> {
  if (typeof window === 'undefined') return;

  // Avoid counting the portfolio owner's own views
  if (
    auth.currentUser?.emailVerified &&
    auth.currentUser.email?.toLowerCase() === OWNER_EMAIL
  ) {
    return;
  }

  try {
    if (window.sessionStorage.getItem(LOGGED_KEY) === '1') {
      return;
    }
    window.sessionStorage.setItem(LOGGED_KEY, '1');
  } catch {
    // Continue if sessionStorage is unavailable
  }

  const params = new URLSearchParams(window.location.search);
  const viewerTag = clip(
    params.get('viewer') || params.get('name') || params.get('ref') || params.get('utm_source') || '',
    120
  );
  const companyTag = clip(
    params.get('company') || params.get('ref') || params.get('utm_campaign') || params.get('utm_source') || '',
    120
  );

  const timezone = getTimezone();
  const locationLabel = await resolveLocationSummary(timezone);
  const sessionId = getSessionId();
  const visitId = generateSafeId('v');
  const landingPath = clip(
    `${window.location.pathname}${window.location.search}` || '/',
    240
  ) || '/';

  const payload = {
    ownerEmail: OWNER_EMAIL,
    sessionId,
    visitorType: viewerTag || companyTag ? 'referral' : 'anonymous',
    visitorName: viewerTag ? viewerTag : 'Anonymous Visitor',
    visitorEmail: '',
    companyOrTag: companyTag,
    locationLabel: clip(locationLabel, 140) || 'Unknown',
    timezone,
    deviceType: detectDeviceType(),
    browser: detectBrowser(),
    os: detectOs(),
    referrer: getReferrerLabel(),
    landingPath,
    language: clip(navigator.language || 'en', 32) || 'en',
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, VISITS_COLLECTION, visitId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${VISITS_COLLECTION}/${visitId}`);
  }
}

export async function logIdentifiedContactVisit(
  senderName: string,
  senderEmail: string,
  topic: string
): Promise<void> {
  if (typeof window === 'undefined') return;

  const timezone = getTimezone();
  const locationLabel = await resolveLocationSummary(timezone);
  const sessionId = getSessionId();
  const visitId = generateSafeId('c');
  const landingPath = clip(
    `${window.location.pathname}${window.location.search}` || '/',
    240
  ) || '/';

  const payload = {
    ownerEmail: OWNER_EMAIL,
    sessionId,
    visitorType: 'contact',
    visitorName: clip(senderName, 120) || 'Contact Visitor',
    visitorEmail: clip(senderEmail, 180),
    companyOrTag: clip(topic ? `Contact: ${topic}` : 'Contact Form', 120),
    locationLabel: clip(locationLabel, 140) || 'Unknown',
    timezone,
    deviceType: detectDeviceType(),
    browser: detectBrowser(),
    os: detectOs(),
    referrer: getReferrerLabel(),
    landingPath,
    language: clip(navigator.language || 'en', 32) || 'en',
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, VISITS_COLLECTION, visitId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${VISITS_COLLECTION}/${visitId}`);
  }
}
