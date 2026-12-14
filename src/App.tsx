import { useState } from 'react';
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

export default function App() {
  const [resumeOpen, setResumeOpen] = useState(false);

  return (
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
      <Navbar onOpenResume={() => setResumeOpen(true)} />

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
      <Footer />

      {/* Embedded Attached Resume PDF Viewer Modal */}
      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
    </div>
  );
}
