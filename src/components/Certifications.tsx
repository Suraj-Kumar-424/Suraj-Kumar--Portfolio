import { useState } from 'react';
import { Award, FileText } from 'lucide-react';
import { CERTIFICATIONS, CertificationItem } from '../data/resumeData';
import { trackVisitorEvent } from '../utils/visitorTracker';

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

export default function Certifications({ onOpenResume }: CertificationsProps) {
  const [filter, setFilter] = useState<CertFilter>('all');

  const visibleCerts =
    filter === 'all' ? CERTIFICATIONS : CERTIFICATIONS.filter((c) => c.category === filter);

  return (
    <section
      id="certifications"
      className="w-full bg-[#FFFFFF] text-[#1F1D18] py-20 sm:py-24 border-t border-black/[0.08]"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 lg:px-10">
        <div className="text-center max-w-2xl mx-auto mb-9">
          <p className="cozy-kicker mb-2">Credentials</p>
          <h2 className="cozy-heading mb-4">Certifications &amp; learning</h2>
          <p className="text-sm sm:text-base text-[#5C5850]">
            Continuous learning across AI Product Management, Agile Scrum, SQL, Power BI, and Lean
            Six Sigma.
          </p>
        </div>

        {/* Cozy Filter Tabs + Resume Button */}
        <div className="flex flex-wrap items-center justify-center gap-4 mb-10">
          <div
            className="flex flex-wrap items-center justify-center gap-2"
            role="tablist"
            aria-label="Filter certifications"
          >
            {CERT_FILTERS.map((tab) => {
              const isActive = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setFilter(tab.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-colors border ${
                    isActive
                      ? 'bg-[#3D5A4C] text-white border-[#3D5A4C]'
                      : 'bg-[#F7F5F0] text-[#5C5850] border-black/10 hover:text-[#1F1D18]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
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
            className="cozy-btn-outline !text-xs !py-2 !px-4"
          >
            <FileText className="w-3.5 h-3.5 text-[#3D5A4C]" aria-hidden="true" />
            <span>View Full Resume</span>
          </button>
        </div>

        {/* Warm Certification Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {visibleCerts.map((cert) => (
            <div
              key={cert.title}
              className="rounded-2xl bg-[#F7F5F0]/75 hover:bg-[#F7F5F0] border border-black/[0.08] p-5 flex items-start gap-3.5 transition-colors"
            >
              <div className="w-9 h-9 rounded-xl bg-[#E8EFEA] text-[#3D5A4C] flex items-center justify-center shrink-0">
                <Award className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-[#1F1D18] leading-snug">{cert.title}</h3>
                <p className="text-xs text-[#5C5850] mt-1">
                  {CATEGORY_LABEL[cert.category]}
                  {cert.issuer ? ` · ${cert.issuer}` : ''}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
