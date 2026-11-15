import React, { useRef } from 'react';
import { Award, Download, X, CheckCircle2, ShieldCheck, Printer } from 'lucide-react';

interface CertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  recipientName: string;
  recipientHandle: string;
  achievementTitle: string;
  rankText?: string;
  dateStr?: string;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({
  isOpen,
  onClose,
  recipientName,
  recipientHandle,
  achievementTitle,
  rankText = '1st Place Winner',
  dateStr = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
}) => {
  const certRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadSvg = () => {
    if (!certRef.current) return;
    const svgContent = `
      <svg xmlns="http://www.w3.org/2000/svg" width="800" height="550" viewBox="0 0 800 550">
        <rect width="800" height="550" fill="#0f172a" />
        <rect x="20" y="20" width="760" height="510" fill="none" stroke="#38bdf8" stroke-width="4" rx="16" />
        <rect x="30" y="30" width="740" height="490" fill="none" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="6,6" rx="12" />
        
        <text x="400" y="100" font-family="sans-serif" font-size="28" font-weight="bold" fill="#38bdf8" text-anchor="middle">DAGNA COMPETITIVE PROGRAMMING</text>
        <text x="400" y="130" font-family="sans-serif" font-size="14" fill="#94a3b8" letter-spacing="4" text-anchor="middle">CERTIFICATE OF EXCELLENCE</text>
        
        <text x="400" y="190" font-family="sans-serif" font-size="14" fill="#cbd5e1" text-anchor="middle">This is proudly presented to</text>
        <text x="400" y="240" font-family="sans-serif" font-size="32" font-weight="bold" fill="#ffffff" text-anchor="middle">${recipientName}</text>
        <text x="400" y="270" font-family="monospace" font-size="16" fill="#38bdf8" text-anchor="middle">@${recipientHandle}</text>
        
        <text x="400" y="325" font-family="sans-serif" font-size="15" fill="#94a3b8" text-anchor="middle">for outstanding performance and securing</text>
        <text x="400" y="360" font-family="sans-serif" font-size="22" font-weight="bold" fill="#f59e0b" text-anchor="middle">${rankText}</text>
        <text x="400" y="390" font-family="sans-serif" font-size="16" fill="#ffffff" text-anchor="middle">${achievementTitle}</text>
        
        <text x="100" y="480" font-family="monospace" font-size="12" fill="#64748b">Date: ${dateStr}</text>
        <text x="700" y="480" font-family="monospace" font-size="12" fill="#64748b" text-anchor="end">Signed: Dagna Collegiate Jury</text>
      </svg>
    `;

    const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `dagna-certificate-${recipientHandle}.svg`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-3xl rounded-3xl shadow-2xl overflow-hidden flex flex-col">
        {/* Modal Top Bar */}
        <div className="px-6 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Award className="w-5 h-5 text-amber-400" />
            <h3 className="text-base font-bold text-white">Official Certificate of Achievement</h3>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleDownloadSvg}
              className="flex items-center space-x-1.5 px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-xs font-mono font-medium transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download SVG</span>
            </button>
            <button
              onClick={handlePrint}
              className="flex items-center space-x-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-mono transition"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Certificate Preview Card */}
        <div className="p-8 bg-slate-950 flex items-center justify-center overflow-auto">
          <div
            ref={certRef}
            className="w-full max-w-2xl bg-gradient-to-b from-slate-900 to-slate-950 border-4 border-sky-500/80 rounded-2xl p-8 relative shadow-2xl text-center space-y-6"
          >
            {/* Inner dashed gold border */}
            <div className="absolute inset-2 border-2 border-dashed border-amber-500/40 rounded-xl pointer-events-none" />

            <div className="space-y-1">
              <div className="text-2xl font-black tracking-widest text-sky-400 uppercase font-mono">
                DAGNA ONLINE JUDGE
              </div>
              <div className="text-[11px] font-mono tracking-widest text-slate-400 uppercase">
                Certificate of Competitive Excellence
              </div>
            </div>

            <div className="space-y-2 py-4">
              <p className="text-xs font-mono text-slate-400">This honor is awarded to</p>
              <h2 className="text-3xl font-extrabold text-white tracking-tight">{recipientName}</h2>
              <p className="text-sm font-mono text-sky-400 font-semibold">@{recipientHandle}</p>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-mono text-slate-400">for exceptional algorithmic problem solving, achieving</p>
              <div className="inline-block bg-amber-500/10 border border-amber-500/30 px-6 py-2 rounded-xl">
                <span className="text-xl font-black text-amber-400 font-mono">{rankText}</span>
              </div>
              <p className="text-sm font-semibold text-slate-200 mt-2">{achievementTitle}</p>
            </div>

            <div className="pt-6 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono text-slate-500">
              <div className="text-left">
                <span>Date: {dateStr}</span>
                <span className="block text-[10px] text-slate-600">Verification ID: DAGNA-{Date.now().toString(36).toUpperCase()}</span>
              </div>

              <div className="flex items-center space-x-1.5 text-emerald-400">
                <ShieldCheck className="w-4 h-4" />
                <span>Verified Online Jury</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
