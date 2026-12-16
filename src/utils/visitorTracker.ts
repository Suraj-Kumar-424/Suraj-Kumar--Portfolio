import {
  doc,
  increment,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  OWNER_EMAIL,
} from '../firebase';

export type TrafficSourceName = 'LinkedIn' | 'Google' | 'Direct' | 'Referral';
export type TrafficSourceId = 'linkedin' | 'google' | 'direct' | 'referral';
export type VisitorEventType = 'page_view' | 'click' | 'resume_download' | 'project_view';
export type ProjectCategory = 'Project' | 'Showcase' | 'Case Study';

const VISITOR_SESSION_KEY = 'sk_portfolio_persistent_session_v2';
const TAB_LOGGED_KEY = 'sk_portfolio_tab_logged_v2';

const SESSIONS_COLLECTION = 'visitor_sessions';
const EVENTS_COLLECTION = 'visitor_events';
const LEADS_COLLECTION = 'contact_leads';
const PROJECTS_COLLECTION = 'portfolio_projects';
const SOURCES_COLLECTION = 'visitor_sources';

const loggedProjectsThisTab = new Set<string>();
const loggedClicksThisTab = new Set<string>();
let cachedGeo: { country: string; city: string } | null = null;
let geoPromise: Promise<{ country: string; city: string }> | null = null;

function clip(value: string, max: number): string {
  return String(value || '').trim().slice(0, max);
}

function sanitizeId(raw: string, fallback: string, minLen = 8): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  if (cleaned.length >= minLen) return cleaned;
  return fallback;
}

function generateSafeId(prefix: string): string {
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/[^a-zA-Z0-9]/g, '')
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
  return sanitizeId(`${prefix}_${randomPart}`, `${prefix}_12345678`);
}

function isOwnerSignedIn(): boolean {
  return Boolean(
    auth.currentUser?.emailVerified &&
      auth.currentUser.email?.toLowerCase() === OWNER_EMAIL
  );
}

export function getPersistentSessionId(): string {
  if (typeof window === 'undefined') return 'sess_serverfallback';
  try {
    const existing = window.localStorage.getItem(VISITOR_SESSION_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) {
      return existing;
    }
    const created = generateSafeId('sess');
    window.localStorage.setItem(VISITOR_SESSION_KEY, created);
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

function getTimezone(): string {
  try {
    return (Intl.DateTimeFormat().resolvedOptions().timeZone || 'Unknown').slice(0, 80);
  } catch {
    return 'Unknown';
  }
}

function getReferrerHost(): string {
  if (typeof document === 'undefined' || !document.referrer) return 'Direct';
  try {
    const url = new URL(document.referrer);
    if (url.hostname === window.location.hostname) return 'Direct';
    return clip(url.hostname, 240) || 'Direct';
  } catch {
    return clip(document.referrer, 240) || 'Direct';
  }
}

function classifyTrafficSource(): {
  sourceId: TrafficSourceId;
  sourceName: TrafficSourceName;
  referrerHost: string;
  visitorLabel: string;
} {
  if (typeof window === 'undefined') {
    return {
      sourceId: 'direct',
      sourceName: 'Direct',
      referrerHost: 'Direct',
      visitorLabel: 'Anonymous Visitor',
    };
  }

  const params = new URLSearchParams(window.location.search);
  const utmSource = (params.get('utm_source') || '').trim().toLowerCase();
  const refParam = (params.get('ref') || params.get('viewer') || params.get('company') || '').trim();
  const referrerHost = getReferrerHost();
  const refLower = `${utmSource} ${refParam.toLowerCase()} ${referrerHost.toLowerCase()}`;

  let sourceId: TrafficSourceId = 'direct';
  let sourceName: TrafficSourceName = 'Direct';

  if (/linkedin|lnkd\.in/.test(refLower)) {
    sourceId = 'linkedin';
    sourceName = 'LinkedIn';
  } else if (/google/.test(refLower)) {
    sourceId = 'google';
    sourceName = 'Google';
  } else if (refParam || utmSource || (referrerHost && referrerHost !== 'Direct')) {
    sourceId = 'referral';
    sourceName = 'Referral';
  }

  const visitorLabel = clip(refParam || params.get('name') || '', 120) || 'Anonymous Visitor';
  return { sourceId, sourceName, referrerHost, visitorLabel };
}

async function resolveGeoOnce(): Promise<{ country: string; city: string }> {
  if (cachedGeo) return cachedGeo;
  if (geoPromise) return geoPromise;

  geoPromise = (async () => {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 1600);
    try {
      const res = await fetch('https://ipapi.co/json/', { signal: controller.signal });
      window.clearTimeout(timeoutId);
      if (!res.ok) {
        cachedGeo = { country: 'Unknown', city: '' };
        return cachedGeo;
      }
      const data = (await res.json()) as { country_name?: string; city?: string };
      cachedGeo = {
        country: clip(data.country_name || 'Unknown', 100) || 'Unknown',
        city: clip(data.city || '', 100),
      };
      return cachedGeo;
    } catch {
      window.clearTimeout(timeoutId);
      cachedGeo = { country: 'Unknown', city: '' };
      return cachedGeo;
    }
  })();

  return geoPromise;
}

function isNotFoundError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const code = String((error as { code?: unknown }).code ?? '');
  const msg = String((error as { message?: unknown }).message ?? '');
  return code === 'not-found' || /no document to update/i.test(msg);
}

/**
 * 1. Tracks visitor_sessions (creates on first visit or increments visitCount + updates lastVisit)
 * 2. Increments visitor_sources/{sourceId} (LinkedIn / Google / Direct / Referral)
 * 3. Records a single 'page_view' event in visitor_events for the tab session
 */
export async function trackPortfolioLanding(): Promise<void> {
  if (typeof window === 'undefined' || isOwnerSignedIn()) return;

  try {
    if (window.sessionStorage.getItem(TAB_LOGGED_KEY) === '1') {
      return;
    }
    window.sessionStorage.setItem(TAB_LOGGED_KEY, '1');
  } catch {
    // Continue if sessionStorage is restricted
  }

  const sessionId = getPersistentSessionId();
  const { sourceId, sourceName, referrerHost, visitorLabel } = classifyTrafficSource();
  const timezone = getTimezone();
  const geo = await resolveGeoOnce();
  const deviceType = detectDeviceType();
  const browser = detectBrowser();
  const os = detectOs();
  const landingPath = clip(`${window.location.pathname}${window.location.search}` || '/', 240) || '/';

  // A. Upsert visitor_sessions/{sessionId} without requiring read permission
  const sessionRef = doc(db, SESSIONS_COLLECTION, sessionId);
  try {
    await updateDoc(sessionRef, {
      lastVisit: serverTimestamp(),
      visitCount: increment(1),
      country: geo.country,
      city: geo.city,
      timezone,
      deviceType,
      browser,
      os,
      visitorLabel,
      landingPath,
    });
  } catch (updateErr) {
    if (isNotFoundError(updateErr)) {
      try {
        await setDoc(sessionRef, {
          ownerEmail: OWNER_EMAIL,
          sessionId,
          firstVisit: serverTimestamp(),
          lastVisit: serverTimestamp(),
          visitCount: 1,
          country: geo.country,
          city: geo.city,
          timezone,
          deviceType,
          browser,
          os,
          sourceCategory: sourceName,
          referrer: referrerHost,
          visitorLabel,
          landingPath,
        });
      } catch (createErr) {
        handleFirestoreError(createErr, OperationType.CREATE, `${SESSIONS_COLLECTION}/${sessionId}`);
      }
    } else {
      handleFirestoreError(updateErr, OperationType.UPDATE, `${SESSIONS_COLLECTION}/${sessionId}`);
    }
  }

  // B. Increment visitor_sources/{sourceId}
  const sourceRef = doc(db, SOURCES_COLLECTION, sourceId);
  try {
    await updateDoc(sourceRef, {
      visits: increment(1),
      lastVisitAt: serverTimestamp(),
    });
  } catch (updateErr) {
    if (isNotFoundError(updateErr)) {
      try {
        await setDoc(sourceRef, {
          ownerEmail: OWNER_EMAIL,
          sourceId,
          sourceName,
          visits: 1,
          lastVisitAt: serverTimestamp(),
        });
      } catch (createErr) {
        handleFirestoreError(createErr, OperationType.CREATE, `${SOURCES_COLLECTION}/${sourceId}`);
      }
    } else {
      handleFirestoreError(updateErr, OperationType.UPDATE, `${SOURCES_COLLECTION}/${sourceId}`);
    }
  }

  // C. Log initial page_view event
  const eventId = generateSafeId('ev');
  try {
    await setDoc(doc(db, EVENTS_COLLECTION, eventId), {
      ownerEmail: OWNER_EMAIL,
      sessionId,
      eventType: 'page_view',
      targetId: 'portfolio_home',
      targetLabel: 'Portfolio Loaded',
      sourceCategory: sourceName,
      country: geo.country,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `${EVENTS_COLLECTION}/${eventId}`);
  }
}

/**
 * Logs deduplicated visitor_events ('click' | 'resume_download' | 'project_view')
 */
export async function trackVisitorEvent(
  eventType: Exclude<VisitorEventType, 'page_view'>,
  targetId: string,
  targetLabel: string
): Promise<void> {
  if (typeof window === 'undefined' || isOwnerSignedIn()) return;

  const dedupeKey = `${eventType}:${targetId}`;
  if (eventType !== 'resume_download' && loggedClicksThisTab.has(dedupeKey)) {
    return;
  }
  loggedClicksThisTab.add(dedupeKey);

  const sessionId = getPersistentSessionId();
  const { sourceName } = classifyTrafficSource();
  const geo = cachedGeo ?? (await resolveGeoOnce());
  const eventId = generateSafeId('ev');

  try {
    await setDoc(doc(db, EVENTS_COLLECTION, eventId), {
      ownerEmail: OWNER_EMAIL,
      sessionId,
      eventType,
      targetId: clip(targetId, 100) || 'unknown',
      targetLabel: clip(targetLabel, 160) || 'Portfolio Action',
      sourceCategory: sourceName,
      country: geo.country,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `${EVENTS_COLLECTION}/${eventId}`);
  }
}

/**
 * Increments portfolio_projects/{projectId} (views or clicks) and records a project_view event
 */
export async function trackProjectEngagement(
  rawProjectId: string,
  title: string,
  category: ProjectCategory,
  action: 'view' | 'click' = 'view'
): Promise<void> {
  if (typeof window === 'undefined' || isOwnerSignedIn()) return;

  const projectId = sanitizeId(rawProjectId.toLowerCase(), 'proj_item', 2);
  const dedupeKey = `${action}:${projectId}`;
  if (loggedProjectsThisTab.has(dedupeKey)) return;
  loggedProjectsThisTab.add(dedupeKey);

  const projectRef = doc(db, PROJECTS_COLLECTION, projectId);
  try {
    await updateDoc(projectRef, {
      ...(action === 'view' ? { views: increment(1) } : { clicks: increment(1) }),
      lastEngagedAt: serverTimestamp(),
    });
  } catch (updateErr) {
    if (isNotFoundError(updateErr)) {
      try {
        await setDoc(projectRef, {
          ownerEmail: OWNER_EMAIL,
          projectId,
          title: clip(title, 160) || projectId,
          category,
          views: action === 'view' ? 1 : 0,
          clicks: action === 'click' ? 1 : 0,
          lastEngagedAt: serverTimestamp(),
        });
      } catch (createErr) {
        handleFirestoreError(createErr, OperationType.CREATE, `${PROJECTS_COLLECTION}/${projectId}`);
      }
    } else {
      handleFirestoreError(updateErr, OperationType.UPDATE, `${PROJECTS_COLLECTION}/${projectId}`);
    }
  }

  await trackVisitorEvent(
    action === 'view' ? 'project_view' : 'click',
    projectId,
    `${category}: ${title}`
  );
}

/**
 * Stores a structured Contact Lead in contact_leads/{leadId} (owner-only read)
 */
export async function saveContactLead(input: {
  name: string;
  company: string;
  email: string;
  purpose: string;
  message: string;
}): Promise<void> {
  if (typeof window === 'undefined') return;

  const sessionId = getPersistentSessionId();
  const geo = cachedGeo ?? (await resolveGeoOnce());
  const leadId = generateSafeId('lead');

  try {
    await setDoc(doc(db, LEADS_COLLECTION, leadId), {
      ownerEmail: OWNER_EMAIL,
      sessionId,
      name: clip(input.name, 120) || 'Contact Visitor',
      company: clip(input.company, 120),
      email: clip(input.email, 180),
      purpose: clip(input.purpose, 150) || 'Portfolio Inquiry',
      message: clip(input.message, 600),
      country: geo.country,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `${LEADS_COLLECTION}/${leadId}`);
  }
}
