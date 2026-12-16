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
const GEO_CACHE_KEY = 'sk_portfolio_geo_cache_v1';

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
  const utmSource = (params.get('utm_source') || params.get('source') || '').trim().toLowerCase();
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

function readCachedGeo(): { country: string; city: string } | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(GEO_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { country?: string; city?: string; savedAt?: number };
    if (
      parsed.country &&
      parsed.country !== 'Unknown' &&
      parsed.savedAt &&
      Date.now() - parsed.savedAt < 24 * 60 * 60 * 1000
    ) {
      return {
        country: clip(parsed.country, 100),
        city: clip(parsed.city || '', 100),
      };
    }
  } catch {
    // Ignore storage read failures
  }
  return null;
}

function writeCachedGeo(geo: { country: string; city: string }): void {
  if (typeof window === 'undefined' || !geo.country || geo.country === 'Unknown') return;
  try {
    window.localStorage.setItem(
      GEO_CACHE_KEY,
      JSON.stringify({ country: geo.country, city: geo.city, savedAt: Date.now() })
    );
  } catch {
    // Ignore storage quota failures
  }
}

async function fetchGeoProvider(url: string, timeoutMs = 1800): Promise<Record<string, unknown> | null> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    window.clearTimeout(timer);
    if (!res.ok) return null;
    return (await res.json()) as Record<string, unknown>;
  } catch {
    window.clearTimeout(timer);
    return null;
  }
}

async function resolveGeoOnce(): Promise<{ country: string; city: string }> {
  if (cachedGeo) return cachedGeo;
  const fromStorage = readCachedGeo();
  if (fromStorage) {
    cachedGeo = fromStorage;
    return fromStorage;
  }
  if (geoPromise) return geoPromise;

  geoPromise = (async () => {
    // Try primary & lightweight fallback geo providers so country resolves reliably
    const d1 = await fetchGeoProvider('https://ipapi.co/json/', 1600);
    if (d1 && typeof d1.country_name === 'string' && d1.country_name.trim()) {
      cachedGeo = {
        country: clip(d1.country_name, 100),
        city: clip(typeof d1.city === 'string' ? d1.city : '', 100),
      };
      writeCachedGeo(cachedGeo);
      return cachedGeo;
    }

    const d2 = await fetchGeoProvider('https://ipwho.is/', 1600);
    if (d2 && d2.success !== false && typeof d2.country === 'string' && d2.country.trim()) {
      cachedGeo = {
        country: clip(d2.country, 100),
        city: clip(typeof d2.city === 'string' ? d2.city : '', 100),
      };
      writeCachedGeo(cachedGeo);
      return cachedGeo;
    }

    const d3 = await fetchGeoProvider('https://get.geojs.io/v1/ip/geo.json', 1600);
    if (d3 && typeof d3.country === 'string' && d3.country.trim()) {
      cachedGeo = {
        country: clip(d3.country, 100),
        city: clip(typeof d3.city === 'string' ? d3.city : '', 100),
      };
      writeCachedGeo(cachedGeo);
      return cachedGeo;
    }

    cachedGeo = { country: 'Unknown', city: '' };
    return cachedGeo;
  })();

  return geoPromise;
}

const KNOWN_DOCS_KEY = 'sk_portfolio_known_docs_v1';
const knownDocsInMemory = new Set<string>();
let knownDocsLoaded = false;

function loadKnownDocs(): Set<string> {
  if (!knownDocsLoaded && typeof window !== 'undefined') {
    knownDocsLoaded = true;
    try {
      const raw = window.localStorage.getItem(KNOWN_DOCS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          parsed.slice(-80).forEach((entry) => {
            if (typeof entry === 'string') knownDocsInMemory.add(entry);
          });
        }
      }
    } catch {
      // Ignore storage read errors
    }
  }
  return knownDocsInMemory;
}

function markKnownDoc(docPath: string): void {
  const set = loadKnownDocs();
  if (set.has(docPath)) return;
  set.add(docPath);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(KNOWN_DOCS_KEY, JSON.stringify(Array.from(set).slice(-80)));
    } catch {
      // Ignore storage quota errors
    }
  }
}

function unmarkKnownDoc(docPath: string): void {
  const set = loadKnownDocs();
  if (!set.has(docPath)) return;
  set.delete(docPath);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(KNOWN_DOCS_KEY, JSON.stringify(Array.from(set)));
    } catch {
      // Ignore storage quota errors
    }
  }
}

function isUpsertFallbackError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const code = String((error as { code?: unknown }).code ?? '').toLowerCase();
  const msg = String((error as { message?: unknown }).message ?? '');
  return (
    code === 'not-found' ||
    code === 'permission-denied' ||
    code === 'already-exists' ||
    /no document to update|missing or insufficient permissions|already exists/i.test(msg)
  );
}

/**
 * Upserts a write-only counter or session document without needing read (`get`) permission.
 * Note: Under strict Firestore rules where `allow update` inspects `resource.data`, calling `updateDoc`
 * on a non-existent document throws `permission-denied`, and calling `setDoc` on an existing counter
 * document throws `permission-denied`. Trying create first for unseen docs (and update first for known
 * docs) with fallback handles both cases cleanly.
 */
async function safeUpsertDoc(
  docPath: string,
  createFn: () => Promise<void>,
  updateFn: () => Promise<void>
): Promise<void> {
  const known = loadKnownDocs().has(docPath);

  if (known) {
    try {
      await updateFn();
      return;
    } catch (updateErr) {
      if (!isUpsertFallbackError(updateErr)) {
        handleFirestoreError(updateErr, OperationType.UPDATE, docPath);
      }
      try {
        await createFn();
        markKnownDoc(docPath);
        return;
      } catch (createErr) {
        unmarkKnownDoc(docPath);
        handleFirestoreError(createErr, OperationType.CREATE, docPath);
      }
    }
  } else {
    try {
      await createFn();
      markKnownDoc(docPath);
      return;
    } catch (createErr) {
      if (!isUpsertFallbackError(createErr)) {
        handleFirestoreError(createErr, OperationType.CREATE, docPath);
      }
      try {
        await updateFn();
        markKnownDoc(docPath);
        return;
      } catch (updateErr) {
        handleFirestoreError(updateErr, OperationType.UPDATE, docPath);
      }
    }
  }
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
  const sessionUpdatePayload: Record<string, unknown> = {
    lastVisit: serverTimestamp(),
    visitCount: increment(1),
    timezone,
    deviceType,
    browser,
    os,
    visitorLabel,
    landingPath,
  };
  if (geo.country && geo.country !== 'Unknown') {
    sessionUpdatePayload.country = geo.country;
    sessionUpdatePayload.city = geo.city;
  }

  await safeUpsertDoc(
    `${SESSIONS_COLLECTION}/${sessionId}`,
    () =>
      setDoc(sessionRef, {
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
      }),
    () => updateDoc(sessionRef, sessionUpdatePayload)
  );

  // B. Increment visitor_sources/{sourceId}
  const sourceRef = doc(db, SOURCES_COLLECTION, sourceId);
  await safeUpsertDoc(
    `${SOURCES_COLLECTION}/${sourceId}`,
    () =>
      setDoc(sourceRef, {
        ownerEmail: OWNER_EMAIL,
        sourceId,
        sourceName,
        visits: 1,
        lastVisitAt: serverTimestamp(),
      }),
    () =>
      updateDoc(sourceRef, {
        visits: increment(1),
        lastVisitAt: serverTimestamp(),
      })
  );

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
  await safeUpsertDoc(
    `${PROJECTS_COLLECTION}/${projectId}`,
    () =>
      setDoc(projectRef, {
        ownerEmail: OWNER_EMAIL,
        projectId,
        title: clip(title, 160) || projectId,
        category,
        views: action === 'view' ? 1 : 0,
        clicks: action === 'click' ? 1 : 0,
        lastEngagedAt: serverTimestamp(),
      }),
    () =>
      updateDoc(projectRef, {
        ...(action === 'view' ? { views: increment(1) } : { clicks: increment(1) }),
        lastEngagedAt: serverTimestamp(),
      })
  );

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
