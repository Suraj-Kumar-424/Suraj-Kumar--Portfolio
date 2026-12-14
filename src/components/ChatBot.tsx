import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { FileText, MessageSquare, Send, Volume2, X } from 'lucide-react';
import {
  ALL_TOOLS_LIST,
  CERTIFICATIONS,
  EDUCATION,
  EXPERIENCES,
  PROFILE,
  PROJECTS,
} from '../data/resumeData';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  action?: { label: string; target?: string; openResume?: boolean };
}

interface ChatBotProps {
  onOpenResume: () => void;
}

const DEFAULT_GREETING = 'Hi thank you reaching out my portfolio';

const QUICK_PROMPTS = [
  'Experience',
  'Skills & Tools',
  'Projects',
  'Education',
  'Certifications',
  'Contact',
];

function buildResumeReply(query: string): {
  text: string;
  action?: { label: string; target?: string; openResume?: boolean };
} {
  const q = query.toLowerCase();

  if (q.includes('resume') || q.includes('cv') || q.includes('pdf') || q.includes('download')) {
    return {
      text: `You can preview or download ${PROFILE.name}'s full resume right here. It covers his 9+ years across analytics and Agile delivery, Power BI, SQL, Python, AI product work, and 14 certifications.`,
      action: { label: 'Open Resume PDF', openResume: true },
    };
  }

  if (
    q.includes('experience') ||
    q.includes('work') ||
    q.includes('company') ||
    q.includes('desire') ||
    q.includes('larsen') ||
    q.includes('l&t') ||
    q.includes('kartik')
  ) {
    const summary = EXPERIENCES.map((e) => `${e.role} at ${e.company} (${e.period})`).join(', ');
    return {
      text: `Suraj brings 9+ years of experience, including 3+ years in Agile product delivery: ${summary}. Along the way he has built Power BI suites for 500+ users, cut reporting turnaround by ~30%, and lifted sprint velocity by 25%.`,
      action: { label: 'Jump to Experience', target: 'experience' },
    };
  }

  if (
    q.includes('project') ||
    q.includes('dpms') ||
    q.includes('aquaview') ||
    q.includes('initiative') ||
    q.includes('dashboard')
  ) {
    const names = PROJECTS.map((p) => p.title).join(', ');
    return {
      text: `Some of Suraj's standout work includes ${names}. You can also explore his interactive Aquaview GIS walkthrough, clickable 11-screen DPMS mobile app, and live Power BI dashboards in the showcase.`,
      action: { label: 'Explore Live Showcase', target: 'product-showcase' },
    };
  }

  if (
    q.includes('skill') ||
    q.includes('tool') ||
    q.includes('sql') ||
    q.includes('python') ||
    q.includes('power bi') ||
    q.includes('ai') ||
    q.includes('agile')
  ) {
    return {
      text: `Suraj combines Product Management (PRDs, RICE, MoSCoW, Scrum), Product Analytics (Power BI, SQL, Python with Pandas and Matplotlib, Mixpanel, Amplitude, GA4, A/B testing), and practical AI product workflows (LLMs, RAG, agents), plus ${ALL_TOOLS_LIST.length} everyday tools like Figma, Miro, Jira, and Google AI Studio.`,
      action: { label: 'View Skills & Tools', target: 'skills' },
    };
  }

  if (
    q.includes('education') ||
    q.includes('degree') ||
    q.includes('mca') ||
    q.includes('b.tech') ||
    q.includes('college') ||
    q.includes('university')
  ) {
    const edus = EDUCATION.map((e) => `${e.degree} from ${e.institution} (${e.period})`).join(' and a ');
    return {
      text: `Suraj holds a ${edus}.`,
      action: { label: 'View About & Education', target: 'about' },
    };
  }

  if (q.includes('cert') || q.includes('scrum') || q.includes('six sigma') || q.includes('pmi')) {
    return {
      text: `Suraj has earned ${CERTIFICATIONS.length} certifications spanning AI & Data Science Product Management, Professional Scrum Master (PSM), SQL, Power BI, Lean Six Sigma, and Atlassian Agile Project Management.`,
      action: { label: 'See All 14 Certifications', target: 'certifications' },
    };
  }

  if (
    q.includes('contact') ||
    q.includes('email') ||
    q.includes('phone') ||
    q.includes('call') ||
    q.includes('hire') ||
    q.includes('reach') ||
    q.includes('location')
  ) {
    return {
      text: `You can reach ${PROFILE.name} in ${PROFILE.location} at ${PROFILE.phone} or email him directly at ${PROFILE.email}.`,
      action: { label: 'Go to Contact Form', target: 'contact' },
    };
  }

  if (q.includes('hi') || q.includes('hello') || q.includes('hey')) {
    return {
      text: `${DEFAULT_GREETING}. Feel free to ask about Suraj's background, Power BI dashboards, DPMS and Aquaview products, certifications, or how to get in touch.`,
    };
  }

  return {
    text: `${PROFILE.name} is an ${PROFILE.role} with 9+ years of experience across Power BI, SQL, Python, Agile delivery, and practical AI products. Try asking about his experience, projects, tools, or resume.`,
    action: { label: 'Preview Resume PDF', openResume: true },
  };
}

export default function ChatBot({ onOpenResume }: ChatBotProps) {
  const [open, setOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [showGreetingBubble, setShowGreetingBubble] = useState(true);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'bot',
      text: DEFAULT_GREETING,
    },
  ]);

  const hasSpokenDefaultRef = useRef(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const speakText = useCallback(
    (text: string, force = false) => {
      if ((muted && !force) || typeof window === 'undefined' || !('speechSynthesis' in window)) {
        return false;
      }
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'en-US';
        utterance.rate = 1;
        utterance.pitch = 1.05;
        utterance.onstart = () => {
          hasSpokenDefaultRef.current = true;
          setIsSpeaking(true);
        };
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);
        window.speechSynthesis.speak(utterance);
        return true;
      } catch {
        setIsSpeaking(false);
        return false;
      }
    },
    [muted]
  );

  // Attempt default greeting speech on mount; if browser blocks autoplay until first gesture, trigger automatically on first interaction
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (!hasSpokenDefaultRef.current) {
        speakText(DEFAULT_GREETING);
      }
    }, 600);

    const handleFirstInteraction = () => {
      if (!hasSpokenDefaultRef.current && !muted) {
        hasSpokenDefaultRef.current = true;
        speakText(DEFAULT_GREETING);
      }
    };

    window.addEventListener('pointerdown', handleFirstInteraction, { once: true });
    window.addEventListener('keydown', handleFirstInteraction, { once: true });

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('pointerdown', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
    };
  }, [muted, speakText]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  const handleToggleChat = () => {
    setOpen((prev) => {
      const next = !prev;
      if (next && !hasSpokenDefaultRef.current && !muted) {
        hasSpokenDefaultRef.current = true;
        speakText(DEFAULT_GREETING);
      }
      return next;
    });
  };

  const handleReplayGreeting = () => {
    setMuted(false);
    hasSpokenDefaultRef.current = true;
    speakText(DEFAULT_GREETING, true);
  };

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };

    const reply = buildResumeReply(trimmed);
    const botMsg: ChatMessage = {
      id: `bot-${Date.now() + 1}`,
      sender: 'bot',
      text: reply.text,
      action: reply.action,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
    if (!muted) {
      speakText(reply.text);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleActionClick = (action: NonNullable<ChatMessage['action']>) => {
    if (action.openResume) {
      onOpenResume();
      return;
    }
    if (action.target) {
      document.getElementById(action.target)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="fixed bottom-4 left-4 sm:bottom-6 sm:left-6 z-40 flex flex-col items-start gap-3">
      {/* Expandable Glassmorphic Chat Panel */}
      <AnimatePresence>
        {open && (
          <motion.section
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.94 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            aria-label="Portfolio Assistant Chat"
            className="w-[calc(100vw-2rem)] sm:w-[360px] max-h-[72vh] rounded-[24px] bg-[#12141e]/95 backdrop-blur-xl border border-white/15 shadow-[0_24px_60px_rgba(0,0,0,0.65),0_0_30px_rgba(0,212,255,0.18)] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-4 py-3.5 bg-gradient-to-r from-[#00d4ff]/15 via-[#181b28] to-[#9d4edd]/20 border-b border-white/10 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#00d4ff] to-[#9d4edd] p-[2px] shrink-0 shadow-[0_0_16px_rgba(0,212,255,0.35)]">
                  <div className="w-full h-full rounded-full bg-[#0c1018] overflow-hidden flex items-center justify-center">
                    <AnimatedBotAvatar isSpeaking={isSpeaking} />
                  </div>
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-white truncate">Portfolio Assistant</h3>
                  <p className="text-[11px] text-[#00d4ff] truncate">
                    {isSpeaking ? 'Speaking...' : 'Ask about Suraj Kumar'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close chatbot"
                  className="btn-3d btn-3d-glass !p-2"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-3 min-h-[200px] max-h-[300px]">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.sender === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-gradient-to-br from-[#00d4ff] to-[#9d4edd] text-white font-medium rounded-br-sm'
                        : 'bg-white/[0.06] border border-white/10 text-[#e2e8f0] rounded-bl-sm'
                    }`}
                  >
                    {msg.text}
                  </div>
                  {msg.action && (
                    <button
                      type="button"
                      onClick={() => handleActionClick(msg.action!)}
                      className="btn-3d btn-3d-outline !py-1.5 !px-3 text-xs mt-2"
                    >
                      <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{msg.action.label}</span>
                    </button>
                  )}
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* 3D Quick Question Buttons */}
            <div className="px-4 py-2.5 border-t border-white/[0.08] bg-white/[0.02] flex flex-wrap gap-1.5">
              {QUICK_PROMPTS.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => sendMessage(topic)}
                  className="btn-3d btn-3d-glass !py-1 !px-2.5 text-[11px]"
                >
                  {topic}
                </button>
              ))}
            </div>

            {/* Input Bar */}
            <form
              onSubmit={handleSubmit}
              className="p-3 border-t border-white/10 bg-[#0e1017] flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about skills, projects..."
                aria-label="Ask portfolio assistant"
                className="flex-1 min-w-0 bg-white/[0.06] border border-white/15 rounded-xl px-3 py-2 text-xs sm:text-sm text-white placeholder:text-[#8c93a3] focus:outline-none focus:border-[#00d4ff]"
              />
              <button
                type="submit"
                aria-label="Send message"
                className="btn-3d btn-3d-primary !py-2 !px-3.5 text-xs"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Default Speech Bubble + Animated Left-Side 3D Bot Launcher */}
      <div className="flex items-end gap-3">
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          className="relative"
        >
          {/* Sound-wave pulse ring while speaking */}
          {isSpeaking && (
            <span
              aria-hidden="true"
              className="absolute -inset-2 rounded-full border-2 border-[#00d4ff]/60 animate-ping pointer-events-none"
            />
          )}

          <button
            type="button"
            onClick={handleToggleChat}
            aria-expanded={open}
            aria-label={open ? 'Close animated portfolio chatbot' : 'Open animated portfolio chatbot'}
            className={`btn-3d btn-3d-circle w-16 h-16 sm:w-[70px] sm:h-[70px] !p-[3px] relative overflow-hidden ${
              isSpeaking ? 'voice-listening' : ''
            }`}
          >
            <span className="w-full h-full rounded-full overflow-hidden bg-[#0b0e16] block">
              <AnimatedBotAvatar isSpeaking={isSpeaking} />
            </span>
          </button>
        </motion.div>

        {/* Floating Greeting Speech Card */}
        <AnimatePresence>
          {!open && showGreetingBubble && (
            <motion.div
              initial={{ opacity: 0, x: -12, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -12, scale: 0.95 }}
              transition={{ duration: 0.25 }}
              className="max-w-[240px] sm:max-w-[270px] rounded-[18px] rounded-bl-sm bg-[#161822]/92 backdrop-blur-xl border border-[#00d4ff]/35 p-3 shadow-[0_14px_34px_rgba(0,0,0,0.5),0_0_20px_rgba(0,212,255,0.15)]"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-medium text-white leading-snug">
                  &ldquo;{DEFAULT_GREETING}&rdquo;
                </p>
                <button
                  type="button"
                  onClick={() => setShowGreetingBubble(false)}
                  aria-label="Dismiss greeting bubble"
                  className="btn-3d btn-3d-glass !p-1 shrink-0"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>

              <div className="flex items-center gap-2 mt-2.5">
                <button
                  type="button"
                  onClick={handleReplayGreeting}
                  className="btn-3d btn-3d-outline !py-1 !px-2.5 text-[11px]"
                >
                  <Volume2 className="w-3 h-3" aria-hidden="true" />
                  <span>Speak</span>
                </button>
                <button
                  type="button"
                  onClick={handleToggleChat}
                  className="btn-3d btn-3d-primary !py-1 !px-2.5 text-[11px]"
                >
                  <MessageSquare className="w-3 h-3" aria-hidden="true" />
                  <span>Chat</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function AnimatedBotAvatar({ isSpeaking }: { isSpeaking: boolean }) {
  return (
    <motion.img
      src="/assets/aistudio/image_251dfdc5.png"
      alt="Portfolio Assistant Robot"
      referrerPolicy="no-referrer"
      animate={
        isSpeaking
          ? { scale: [1.06, 1.14, 1.06], rotate: [-3, 3, -3] }
          : { scale: [1.05, 1.09, 1.05], rotate: [-1.5, 1.5, -1.5] }
      }
      transition={{
        duration: isSpeaking ? 0.7 : 3.4,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
      className="w-full h-full object-cover object-center select-none pointer-events-none"
    />
  );
}
