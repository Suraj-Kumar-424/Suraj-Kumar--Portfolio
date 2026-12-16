import { useState } from 'react';
import { motion } from 'motion/react';
import { Award, FileText } from 'lucide-react';
import { CERTIFICATIONS, CertificationItem } from '../data/resumeData';
import { trackVisitorEvent } from '../utils/visitorTracker';
import Card3D from './Card3D';

interface CertificationsProps {
  onOpenResume: () => void;
}

type CertFilter = 'all' | CertificationItem['category'];

const CERT_FILTERS: { id: CertFilter; label: string }[] = [
  { id: 'all', label: `All (${CERTIFICATIONS.length})` },
  {
    id: 'product',
    label: `Product & Agile (${CERTIFICATIONS.filter((c) => c.category === 'product').length})`,
  },
  {
    id: 'ai-data',
    label: `AI & Data (${CERTIFICATIONS.filter((c) => c.category === 'ai-data').length})`,
  },
  {
    id: 'delivery',
    label: `Operations & PM (${CERTIFICATIONS.filter((c) => c.category === 'delivery').length})`,
  },
];

const CATEGORY_LABEL: Record<CertificationItem['category'], string> = {
  product: 'Product & Agile',
  'ai-data': 'AI & Data Science',
  delivery: 'Operations & PM',
};

const CATEGORY_GLOW: Record<CertificationItem['category'], string> = {
  product: '#00d4ff',
  'ai-data': '#9d4edd',
  delivery: '#22d3ee',
};

export default function Certifications({ onOpenResume }: CertificationsProps) {
  const [filter, setFilter] = useState<CertFilter>('all');

  const visibleCerts =
    filter === 'all' ? CERTIFICATIONS : CERTIFICATIONS.filter((c) => c.category === filter);

  return (
    <section
      id="certifications"
      className="relative z-10 w-full py-24 bg-[#0d1018]/58 backdrop-blur-[2px] border-t border-white/[0.08]"
    >
      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14">
        <motion.h2
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="section-title mb-4"
        >
          Certifications &amp; Credentials
        </motion.h2>
        <p className="text-center text-sm sm:text-base text-[#b3b3b3] max-w-2xl mx-auto mb-8">
          Continuous learning across AI Product Management, Agile Scrum, SQL, Power BI, and Lean Six Sigma.
        </p>

        {/* Category Filter Buttons + Single Clean Resume Trigger */}
        <div className="flex flex-wrap items-center justify-center gap-3 mb-10">
          <div
            className="flex flex-wrap items-center justify-center gap-2.5"
            role="tablist"
            aria-label="Filter certifications"
          >
            {CERT_FILTERS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={filter === tab.id}
                onClick={() => setFilter(tab.id)}
                className={`btn-3d text-xs sm:text-sm !py-2 !px-4 ${
                  filter === tab.id ? 'btn-3d-glass-active' : 'btn-3d-glass'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              void trackVisitorEvent(
                'click',
                'cert_view_resume',
                'Certifications: View Full Resume'
              ).catch(() => {});
              onOpenResume();
            }}
            className="btn-3d btn-3d-outline text-xs sm:text-sm !py-2 !px-4"
          >
            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            <span>View Full Resume</span>
          </button>
        </div>

        {/* Clean Certifications Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {visibleCerts.map((cert, idx) => (
            <Card3D
              key={cert.title}
              delay={Math.min(idx * 0.04, 0.28)}
              maxTilt={8}
              glowColor={CATEGORY_GLOW[cert.category]}
              className="rounded-2xl bg-[#10131d]/75 backdrop-blur-md border border-white/12 p-5 h-full"
            >
              <div className="flex items-start gap-3.5 h-full">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#00d4ff]/20 to-[#9d4edd]/20 border border-white/15 flex items-center justify-center text-[#00d4ff] shrink-0">
                  <Award className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm sm:text-base font-semibold text-white leading-snug">
                    {cert.title}
                  </h3>
                  <p className="text-xs text-[#9ca3af] mt-1.5">
                    {CATEGORY_LABEL[cert.category]}
                    {cert.issuer ? ` · ${cert.issuer}` : ''}
                  </p>
                </div>
              </div>
            </Card3D>
          ))}
        </div>
      </div>
    </section>
  );
}
