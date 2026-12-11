import { useEffect, useRef, useState } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Skills from './components/Skills';
import Experience from './components/Experience';
import Projects from './components/Projects';
import ProductShowcase from './components/ProductShowcase';
import Certifications from './components/Certifications';
import Contact from './components/Contact';
import Footer from './components/Footer';
import VoiceNav from './components/VoiceNav';
import ChatBot from './components/ChatBot';
import CursorRing from './components/CursorRing';
import ResumeModal from './components/ResumeModal';

export default function App() {
  const [resumeOpen, setResumeOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    video.defaultMuted = true;
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        // Retry on first pointer interaction if autoplay was paused
        const resume = () => {
          video.muted = true;
          video.play().catch(() => {});
        };
        window.addEventListener('pointerdown', resume, { once: true });
      });
    }
  }, []);

  return (
    <div className="relative min-h-screen w-full bg-transparent text-white flex flex-col items-center">
      {/* Full-Screen Looping Underwater Aquarium Video Background */}
      <div className="bg-animation" aria-hidden="true">
        <video
          ref={videoRef}
          key="bg-aquarium-v1"
          src="/assets/aistudio/bg_aquarium.mp4"
          poster="/assets/aistudio/bg_aquarium_poster.jpg"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#060c16]/18 via-[#08101c]/24 to-[#060c16]/38" />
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
        <Certifications onOpenResume={() => setResumeOpen(true)} />
        <Contact />
      </main>

      {/* Footer */}
      <Footer />

      {/* Left-Side Animated 3D Chatbot */}
      <ChatBot onOpenResume={() => setResumeOpen(true)} />

      {/* Floating 3D Voice Navigation */}
      <VoiceNav onOpenResume={() => setResumeOpen(true)} />

      {/* Embedded Attached Resume PDF Viewer Modal */}
      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
    </div>
  );
}
