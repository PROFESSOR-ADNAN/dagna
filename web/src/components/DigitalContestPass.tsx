import React from 'react';
import { Ticket, QrCode, Download, ShieldCheck, Calendar, User, CheckCircle2 } from 'lucide-react';

interface DigitalContestPassProps {
  contestTitle: string;
  userHandle: string;
  userDisplayName: string;
  txRef?: string;
  amount?: number;
  startAt: string | Date;
  mode?: string;
}

export const DigitalContestPass: React.FC<DigitalContestPassProps> = ({
  contestTitle,
  userHandle,
  userDisplayName,
  txRef = 'DAGNA-CP-2026-98124',
  amount = 150,
  startAt,
  mode = 'ICPC Rules',
}) => {
  const formattedDate = new Date(startAt).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const printPass = () => {
    window.print();
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl max-w-lg mx-auto relative overflow-hidden my-6">
      {/* Holographic glowing background */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-br from-amber-500/20 to-sky-500/20 rounded-full blur-2xl pointer-events-none" />

      {/* Ticket Header */}
      <div className="flex items-center justify-between border-b border-dashed border-slate-700 pb-4 mb-4">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 bg-gradient-to-br from-amber-500 to-amber-600 rounded-xl text-slate-950 font-black">
            <Ticket className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400 font-bold">
              Official Contest Pass
            </span>
            <h3 className="text-base font-bold text-white leading-tight">ዳኛ Dagna Competitive Tour</h3>
          </div>
        </div>

        <div className="text-right">
          <span className="inline-block bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full">
            {amount > 0 ? `${amount} ETB PAID` : 'VERIFIED'}
          </span>
          <div className="text-[10px] text-slate-400 font-mono mt-0.5">via Chapa FinTech</div>
        </div>
      </div>

      {/* Ticket Body */}
      <div className="space-y-4">
        <div>
          <span className="text-xs font-mono text-slate-400 uppercase">Contest Event</span>
          <h4 className="text-lg font-extrabold text-white">{contestTitle}</h4>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs font-mono bg-slate-950 p-3.5 rounded-xl border border-slate-800">
          <div>
            <span className="text-slate-500 block text-[10px] uppercase">Contestant</span>
            <span className="text-slate-200 font-bold">{userDisplayName || userHandle}</span>
            <span className="text-slate-400 text-[11px] block">@{userHandle}</span>
          </div>

          <div>
            <span className="text-slate-500 block text-[10px] uppercase">Contest Format</span>
            <span className="text-sky-400 font-bold">{mode}</span>
          </div>

          <div className="col-span-2 pt-2 border-t border-slate-800/80">
            <span className="text-slate-500 block text-[10px] uppercase">Start Time</span>
            <span className="text-slate-200">{formattedDate}</span>
          </div>
        </div>

        {/* QR Code Verification Section */}
        <div className="flex items-center justify-between bg-slate-950 p-4 rounded-xl border border-slate-800">
          <div className="space-y-1">
            <div className="flex items-center space-x-1 text-emerald-400 text-xs font-mono font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Cryptographically Signed</span>
            </div>
            <div className="text-[10px] font-mono text-slate-500 truncate max-w-[220px]">
              Ref: {txRef}
            </div>
            <div className="text-[10px] text-slate-400 font-mono">
              Scan at arena check-in
            </div>
          </div>

          {/* Procedural SVG QR Code Mock */}
          <div className="p-2 bg-white rounded-lg shadow-md flex items-center justify-center">
            <svg className="w-16 h-16 text-slate-950" viewBox="0 0 100 100" fill="currentColor">
              {/* Corner markers */}
              <rect x="5" y="5" width="28" height="28" fill="black" />
              <rect x="9" y="9" width="20" height="20" fill="white" />
              <rect x="13" y="13" width="12" height="12" fill="black" />

              <rect x="67" y="5" width="28" height="28" fill="black" />
              <rect x="71" y="9" width="20" height="20" fill="white" />
              <rect x="75" y="13" width="12" height="12" fill="black" />

              <rect x="5" y="67" width="28" height="28" fill="black" />
              <rect x="9" y="71" width="20" height="20" fill="white" />
              <rect x="13" y="75" width="12" height="12" fill="black" />

              {/* Data modules pattern */}
              <rect x="40" y="10" width="8" height="8" fill="black" />
              <rect x="52" y="15" width="8" height="8" fill="black" />
              <rect x="40" y="25" width="8" height="8" fill="black" />
              <rect x="40" y="40" width="20" height="20" fill="black" />
              <rect x="45" y="45" width="10" height="10" fill="white" />
              <rect x="65" y="40" width="8" height="8" fill="black" />
              <rect x="75" y="50" width="8" height="8" fill="black" />
              <rect x="15" y="45" width="8" height="8" fill="black" />
              <rect x="40" y="65" width="8" height="8" fill="black" />
              <rect x="55" y="70" width="8" height="8" fill="black" />
              <rect x="70" y="65" width="8" height="8" fill="black" />
              <rect x="80" y="75" width="8" height="8" fill="black" />
            </svg>
          </div>
        </div>
      </div>

      {/* Action footer */}
      <div className="mt-5 pt-3 border-t border-slate-800 flex items-center justify-between">
        <span className="text-[11px] font-mono text-slate-500">Dagna FinTech Gateway</span>
        <button
          onClick={printPass}
          className="flex items-center space-x-1.5 text-xs font-mono font-semibold text-sky-400 hover:text-sky-300 transition"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Save / Print Pass</span>
        </button>
      </div>
    </div>
  );
};
