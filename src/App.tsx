import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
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
  PortfolioVisitRecord,
} from './components/PortfolioViewsModal';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  OWNER_EMAIL,
} from './firebase';
import { logPortfolioVisit } from './utils/visitorTracker';

export default function App() {
  const [resumeOpen, setResumeOpen] = useState(false);
  const [viewsModalOpen, setViewsModalOpen] = useState(false);

  const [authReady, setAuthReady] = useState(false);
  const [signedInEmail, setSignedInEmail] = useState<string | null>(null);
  const [isOwner, setIsOwner] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const [visits, setVisits] = useState<PortfolioVisitRecord[]>([]);
  const [visitsLoading, setVisitsLoading] = useState(false);
  const [visitsError, setVisitsError] = useState('');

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
        setVisits([]);
      }
    });
    return unsubscribe;
  }, []);

  // Log each non-owner visit once per browser session once auth is ready
  useEffect(() => {
    if (!authReady || isOwner) return;
    void logPortfolioVisit().catch(() => {});
  }, [authReady, isOwner]);

  const fetchOwnerVisits = useCallback(async () => {
    const current = auth.currentUser;
    if (!current?.emailVerified || current.email?.toLowerCase() !== OWNER_EMAIL) {
      return;
    }

    const path = 'portfolio_visits';
    setVisitsLoading(true);
    setVisitsError('');
    try {
      const q = query(
        collection(db, path),
        where('ownerEmail', '==', OWNER_EMAIL),
        limit(150)
      );
      const snapshot = await getDocs(q);
      const loaded: PortfolioVisitRecord[] = snapshot.docs.map((snap) => {
        const data = snap.data() as Omit<PortfolioVisitRecord, 'id'>;
        return {
          id: snap.id,
          ...data,
        };
      });

      loaded.sort((a, b) => {
        const aMs = a.createdAt?.toMillis?.() ?? 0;
        const bMs = b.createdAt?.toMillis?.() ?? 0;
        return bMs - aMs;
      });

      setVisits(loaded);
    } catch (error) {
      setVisitsError('Unable to load visitor logs right now.');
      handleFirestoreError(error, OperationType.LIST, path);
    } finally {
      setVisitsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authReady || !isOwner) return;
    void fetchOwnerVisits();
  }, [authReady, isOwner, fetchOwnerVisits]);

  const handleSignInOwner = async () => {
    setAuthLoading(true);
    setAuthError('');
    try {
      const credential = await signInWithPopup(auth, googleProvider);
      const signedEmail = credential.user.email?.toLowerCase() ?? '';
      if (!credential.user.emailVerified || signedEmail !== OWNER_EMAIL) {
        await signOut(auth);
        setIsOwner(false);
        setVisits([]);
        setAuthError(
          `Signed in as ${credential.user.email || 'another account'}. Only ${OWNER_EMAIL} can view portfolio visitors.`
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
    setVisits([]);
    setAuthError('');
  };

  const handleDeleteVisit = async (visitId: string) => {
    const path = `portfolio_visits/${visitId}`;
    try {
      await deleteDoc(doc(db, 'portfolio_visits', visitId));
      setVisits((prev) => prev.filter((item) => item.id !== visitId));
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
          viewCount={visits.length}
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
          viewCount={visits.length}
          onOpenViews={() => setViewsModalOpen(true)}
        />

        {/* Embedded Attached Resume PDF Viewer Modal */}
        <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />

        {/* Owner-Only Private Portfolio Views Modal */}
        <PortfolioViewsModal
          open={viewsModalOpen}
          onClose={() => setViewsModalOpen(false)}
          authReady={authReady}
          isOwner={isOwner}
          signedInEmail={signedInEmail}
          authError={authError}
          authLoading={authLoading}
          visits={visits}
          visitsLoading={visitsLoading}
          visitsError={visitsError}
          onSignInOwner={handleSignInOwner}
          onSignOutOwner={handleSignOutOwner}
          onRefreshVisits={fetchOwnerVisits}
          onDeleteVisit={handleDeleteVisit}
        />
      </div>
    </FirebaseErrorBoundary>
  );
}
