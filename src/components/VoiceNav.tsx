import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Mic, MicOff, Volume2 } from 'lucide-react';
import { downloadResumePdf, scrollToSection } from '../utils/portfolioActions';

interface SpeechRecognitionResultEvent {
  results: {
    [index: number]: {
      [index: number]: {
        transcript: string;
      };
    };
  };
}

interface BrowserSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  onresult: ((event: SpeechRecognitionResultEvent) => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructor = new () => BrowserSpeechRecognition;

interface VoiceNavProps {
  onOpenResume: () => void;
}

const COMMAND_MAP: Record<string, string[]> = {
  home: ['home', 'top', 'landing', 'start'],
  about: ['about', 'profile', 'summary', 'education'],
  skills: ['skills', 'skill', 'tools', 'tech'],
  experience: ['experience', 'experiences', 'work', 'career'],
  projects: ['projects', 'project', 'portfolio', 'initiatives'],
  certifications: ['certifications', 'certificates', 'certs', 'credentials'],
  contact: ['contact', 'reach', 'connect', 'email'],
  download: ['download', 'cv', 'resume', 'pdf'],
};

const QUICK_COMMANDS = [
  { label: 'About', target: 'about' },
  { label: 'Skills', target: 'skills' },
  { label: 'Experience', target: 'experience' },
  { label: 'Projects', target: 'projects' },
  { label: 'Certs', target: 'certifications' },
  { label: 'Contact', target: 'contact' },
];

export default function VoiceNav({ onOpenResume }: VoiceNavProps) {
  const [listening, setListening] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'en-US';
        utterance.rate = 1;
        window.speechSynthesis.speak(utterance);
      } catch {
        // Ignore speech synthesis errors in restricted environments
      }
    }
  };

  const scrollTo = (id: string, spoken: string) => {
    scrollToSection(id);
    speak(spoken);
  };

  const downloadResume = async () => {
    await downloadResumePdf();
    speak('Downloading Suraj Kumar resume');
  };

  const executeCommand = (transcript: string) => {
    const words = transcript.toLowerCase().split(/\s+/);
    for (const [key, triggers] of Object.entries(COMMAND_MAP)) {
      if (triggers.some((t) => words.includes(t) || transcript.toLowerCase().includes(t))) {
        if (key === 'download') {
          downloadResume();
        } else {
          scrollTo(key, `Opening ${key}`);
        }
        return true;
      }
    }
    return false;
  };

  const handleVoiceStart = () => {
    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionConstructor;
      webkitSpeechRecognition?: SpeechRecognitionConstructor;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setExpanded(true);
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = 'en-US';
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.onstart = () => {
        setListening(true);
      };
      recognition.onresult = (event) => {
        const spoken = event.results[0]?.[0]?.transcript ?? '';
        if (spoken) {
          executeCommand(spoken);
        }
      };
      recognition.onerror = () => {
        setListening(false);
        setExpanded(true);
      };
      recognition.onend = () => setListening(false);
      recognition.start();
    } catch {
      setListening(false);
      setExpanded(true);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 60 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.35 }}
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 max-w-[300px] rounded-[22px] bg-[#161822]/90 backdrop-blur-xl border border-white/15 p-3.5 shadow-[0_18px_40px_rgba(0,0,0,0.55),0_0_24px_rgba(0,212,255,0.16)]"
    >
      <div className="flex items-center justify-between gap-3 mb-2.5">
        <div className="flex items-center gap-2 text-xs font-bold text-[#00d4ff]">
          <Volume2 className="w-4 h-4" aria-hidden="true" />
          <span>Voice Nav</span>
        </div>
      </div>

      <div className="flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={handleVoiceStart}
          aria-label={listening ? 'Listening for voice command' : 'Start voice navigation'}
          className={`btn-3d btn-3d-circle w-11 h-11 shrink-0 ${
            listening ? 'voice-listening' : ''
          }`}
        >
          {listening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="grid grid-cols-3 gap-2 pt-3 mt-3 border-t border-white/10">
              {QUICK_COMMANDS.map((cmd) => (
                <button
                  key={cmd.target}
                  type="button"
                  onClick={() => scrollTo(cmd.target, `Opening ${cmd.label}`)}
                  className="btn-3d btn-3d-glass !py-1.5 !px-2 text-[11px]"
                >
                  {cmd.label}
                </button>
              ))}
              <button
                type="button"
                onClick={onOpenResume}
                className="btn-3d btn-3d-primary col-span-3 !py-1.5 !px-3 text-xs mt-1"
              >
                Open Attached Resume PDF
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
