import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDocs,
  limit,
  query,
  where,
} from 'firebase/firestore';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Skills from './components/Skills';
import Experience from './components/Experience';
import Projects from './components/Projects';
import ProductShowcase from './components/ProductShowcase';
import CaseStudies from './components/CaseStudies';
import Certifications from './components/Certifications';
import Contact from './components/Contact';
import Footer from './components/Footer';
import CursorRing from './components/CursorRing';
import ResumeModal from './components/ResumeModal';
import FirebaseErrorBoundary from './components/FirebaseErrorBoundary';
import PortfolioViewsModal, {
  ContactLeadRecord,
  PortfolioProjectMetricRecord,
  VisitorEventRecord,
  VisitorSessionRecord,
  VisitorSourceMetricRecord,
} from './components/PortfolioViewsModal';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  OWNER_EMAIL,
} from './firebase';
import { trackPortfolioLanding } from './utils/visitorTracker';

export default function App() {
  const [resumeOpen, setResumeOpen] = useState(false);
  const [viewsModalOpen, setViewsModalOpen] = useState(false);

  const [authReady, setAuthReady] = useState(false);
  const [signedInEmail, setSignedInEmail] = useState<string | null>(null);
  const [isOwner, setIsOwner] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const [sessionTotalCount, setSessionTotalCount] = useState(0);
  const [sessions, setSessions] = useState<VisitorSessionRecord[]>([]);
  const [events, setEvents] = useState<VisitorEventRecord[]>([]);
  const [leads, setLeads] = useState<ContactLeadRecord[]>([]);
  const [projects, setProjects] = useState<PortfolioProjectMetricRecord[]>([]);
  const [sources, setSources] = useState<VisitorSourceMetricRecord[]>([]);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [analyticsError, setAnalyticsError] = useState('');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      const email = user?.email ?? null;
      const verifiedOwner = Boolean(
        user?.emailVerified && email?.toLowerCase() === OWNER_EMAIL
      );
      setSignedInEmail(email);
      setIsOwner(verifiedOwner);
      setAuthReady(true);

      if (!verifiedOwner) {
        setSessionTotalCount(0);
        setSessions([]);
        setEvents([]);
        setLeads([]);
        setProjects([]);
        setSources([]);
      }
    });
    return unsubscribe;
  }, []);

  // Track landing session, traffic source, and page_view once per browser tab
  useEffect(() => {
    if (!authReady || isOwner) return;
    void trackPortfolioLanding().catch(() => {});
  }, [authReady, isOwner]);

  // Lightweight aggregate count query (1 read unit) for Navbar/Footer eye badge
  const fetchSessionCount = useCallback(async () => {
    const current = auth.currentUser;
    if (!current?.emailVerified || current.email?.toLowerCase() !== OWNER_EMAIL) {
      return;
    }

    const path = 'visitor_sessions';
    try {
      const q = query(collection(db, path), where('ownerEmail', '==', OWNER_EMAIL));
      const countSnap = await getCountFromServer(q);
      setSessionTotalCount(countSnap.data().count);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  }, []);

  // Lazy-load all 5 analytics collections only when the owner opens the dashboard modal
  const fetchOwnerAnalytics = useCallback(async () => {
    const current = auth.currentUser;
    if (!current?.emailVerified || current.email?.toLowerCase() !== OWNER_EMAIL) {
      return;
    }

    setAnalyticsLoading(true);
    setAnalyticsError('');
    try {
      const ownerFilter = where('ownerEmail', '==', OWNER_EMAIL);

      const [sessionsSnap, eventsSnap, leadsSnap, projectsSnap, sourcesSnap] =
        await Promise.all([
          getDocs(query(collection(db, 'visitor_sessions'), ownerFilter, limit(50))),
          getDocs(query(collection(db, 'visitor_events'), ownerFilter, limit(60))),
          getDocs(query(collection(db, 'contact_leads'), ownerFilter, limit(50))),
          getDocs(query(collection(db, 'portfolio_projects'), ownerFilter, limit(25))),
          getDocs(query(collection(db, 'visitor_sources'), ownerFilter, limit(10))),
        ]);

      const loadedSessions: VisitorSessionRecord[] = sessionsSnap.docs
        .map((snap) => ({
          id: snap.id,
          ...(snap.data() as Omit<VisitorSessionRecord, 'id'>),
        }))
        .sort((a, b) => (b.lastVisit?.toMillis?.() ?? 0) - (a.lastVisit?.toMillis?.() ?? 0));

      const loadedEvents: VisitorEventRecord[] = eventsSnap.docs
        .map((snap) => ({
          id: snap.id,
          ...(snap.data() as Omit<VisitorEventRecord, 'id'>),
        }))
        .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));

      const loadedLeads: ContactLeadRecord[] = leadsSnap.docs
        .map((snap) => ({
          id: snap.id,
          ...(snap.data() as Omit<ContactLeadRecord, 'id'>),
        }))
        .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));

      const loadedProjects: PortfolioProjectMetricRecord[] = projectsSnap.docs.map((snap) => ({
        id: snap.id,
        ...(snap.data() as Omit<PortfolioProjectMetricRecord, 'id'>),
      }));

      const loadedSources: VisitorSourceMetricRecord[] = sourcesSnap.docs.map((snap) => ({
        id: snap.id,
        ...(snap.data() as Omit<VisitorSourceMetricRecord, 'id'>),
      }));

      setSessions(loadedSessions);
      setEvents(loadedEvents);
      setLeads(loadedLeads);
      setProjects(loadedProjects);
      setSources(loadedSources);
      setSessionTotalCount((prev) => Math.max(prev, loadedSessions.length));
    } catch (error) {
      setAnalyticsError('Unable to load portfolio analytics right now.');
      handleFirestoreError(error, OperationType.LIST, 'visitor_sessions');
    } finally {
      setAnalyticsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authReady || !isOwner) return;
    void fetchSessionCount();
  }, [authReady, isOwner, fetchSessionCount]);

  useEffect(() => {
    if (!authReady || !isOwner || !viewsModalOpen) return;
    void fetchOwnerAnalytics();
  }, [authReady, isOwner, viewsModalOpen, fetchOwnerAnalytics]);

  const handleSignInOwner = async () => {
    setAuthLoading(true);
    setAuthError('');
    try {
      const credential = await signInWithPopup(auth, googleProvider);
      const signedEmail = credential.user.email?.toLowerCase() ?? '';
      if (!credential.user.emailVerified || signedEmail !== OWNER_EMAIL) {
        await signOut(auth);
        setIsOwner(false);
        setSessionTotalCount(0);
        setSessions([]);
        setEvents([]);
        setLeads([]);
        setProjects([]);
        setSources([]);
        setAuthError(
          `Signed in as ${credential.user.email || 'another account'}. Only ${OWNER_EMAIL} can view portfolio analytics.`
        );
        return;
      }
      setIsOwner(true);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Google sign-in failed.';
      if (!/popup-closed-by-user/i.test(msg)) {
        setAuthError('Could not complete Google sign-in. Please allow popups and try again.');
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOutOwner = async () => {
    await signOut(auth);
    setIsOwner(false);
    setSessionTotalCount(0);
    setSessions([]);
    setEvents([]);
    setLeads([]);
    setProjects([]);
    setSources([]);
    setAuthError('');
  };

  const handleDeleteSession = async (sessionId: string) => {
    const path = `visitor_sessions/${sessionId}`;
    try {
      await deleteDoc(doc(db, 'visitor_sessions', sessionId));
      setSessions((prev) => prev.filter((item) => item.id !== sessionId));
      setSessionTotalCount((prev) => Math.max(0, prev - 1));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const handleDeleteEvent = async (eventId: string) => {
    const path = `visitor_events/${eventId}`;
    try {
      await deleteDoc(doc(db, 'visitor_events', eventId));
      setEvents((prev) => prev.filter((item) => item.id !== eventId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const handleDeleteLead = async (leadId: string) => {
    const path = `contact_leads/${leadId}`;
    try {
      await deleteDoc(doc(db, 'contact_leads', leadId));
      setLeads((prev) => prev.filter((item) => item.id !== leadId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  return (
    <FirebaseErrorBoundary>
      <div className="relative min-h-screen w-full bg-[#0a0c12] text-white flex flex-col items-center">
        {/* Clean Dark Ambient Grid Background */}
        <div className="bg-animation" aria-hidden="true">
          <div className="circuit" />
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 75% 55% at 20% 10%, rgba(0, 212, 255, 0.09), transparent 65%), radial-gradient(ellipse 65% 50% at 85% 85%, rgba(157, 78, 221, 0.1), transparent 65%)',
            }}
          />
        </div>

        {/* 3D Cursor Ring */}
        <CursorRing />

        {/* Top Navigation */}
        <Navbar
          onOpenResume={() => setResumeOpen(true)}
          isOwner={isOwner}
          viewCount={sessionTotalCount}
          onOpenViews={() => setViewsModalOpen(true)}
        />

        {/* Main Content */}
        <main className="relative z-10 w-full flex flex-col items-center">
          <Hero onOpenResume={() => setResumeOpen(true)} />
          <About />
          <Skills />
          <Experience />
          <Projects />
          <ProductShowcase />
          <CaseStudies />
          <Certifications onOpenResume={() => setResumeOpen(true)} />
          <Contact />
        </main>

        {/* Footer */}
        <Footer
          isOwner={isOwner}
          viewCount={sessionTotalCount}
          onOpenViews={() => setViewsModalOpen(true)}
        />

        {/* Embedded Attached Resume PDF Viewer Modal */}
        <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />

        {/* Owner-Only Private Portfolio Analytics Modal */}
        <PortfolioViewsModal
          open={viewsModalOpen}
          onClose={() => setViewsModalOpen(false)}
          authReady={authReady}
          isOwner={isOwner}
          signedInEmail={signedInEmail}
          authError={authError}
          authLoading={authLoading}
          sessionTotalCount={sessionTotalCount}
          sessions={sessions}
          events={events}
          leads={leads}
          projects={projects}
          sources={sources}
          analyticsLoading={analyticsLoading}
          analyticsError={analyticsError}
          onSignInOwner={handleSignInOwner}
          onSignOutOwner={handleSignOutOwner}
          onRefreshAnalytics={async () => {
            await Promise.all([fetchSessionCount(), fetchOwnerAnalytics()]);
          }}
          onDeleteSession={handleDeleteSession}
          onDeleteEvent={handleDeleteEvent}
          onDeleteLead={handleDeleteLead}
        />
      </div>
    </FirebaseErrorBoundary>
  );
}
