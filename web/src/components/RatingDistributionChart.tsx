import React from 'react';

export interface UserRatingTier {
  name: string;
  min: number;
  max: number;
  color: string;
  bgColor: string;
  textColor: string;
  count: number;
}

export const RATING_TIERS: UserRatingTier[] = [
  { name: 'Newbie', min: 0, max: 1199, color: '#94a3b8', bgColor: 'bg-slate-500/20', textColor: 'text-slate-400', count: 420 },
  { name: 'Pupil', min: 1200, max: 1399, color: '#22c55e', bgColor: 'bg-emerald-500/20', textColor: 'text-emerald-400', count: 680 },
  { name: 'Specialist', min: 1400, max: 1599, color: '#06b6d4', bgColor: 'bg-cyan-500/20', textColor: 'text-cyan-400', count: 950 },
  { name: 'Expert', min: 1600, max: 1899, color: '#3b82f6', bgColor: 'bg-blue-500/20', textColor: 'text-blue-400', count: 540 },
  { name: 'Candidate Master', min: 1900, max: 2199, color: '#a855f7', bgColor: 'bg-purple-500/20', textColor: 'text-purple-400', count: 210 },
  { name: 'Master', min: 2200, max: 2399, color: '#f97316', bgColor: 'bg-orange-500/20', textColor: 'text-orange-400', count: 85 },
  { name: 'Grandmaster', min: 2400, max: 3500, color: '#ef4444', bgColor: 'bg-red-500/20', textColor: 'text-red-400', count: 25 },
];

export function getRankTier(rating: number): UserRatingTier {
  for (const tier of RATING_TIERS) {
    if (rating >= tier.min && rating <= tier.max) {
      return tier;
    }
  }
  return RATING_TIERS[0];
}

export const RankBadge: React.FC<{ rating: number; showRating?: boolean }> = ({
  rating,
  showRating = false,
}) => {
  const tier = getRankTier(rating);
  return (
    <span
      className={`inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold font-mono border ${tier.bgColor} ${tier.textColor}`}
      style={{ borderColor: `${tier.color}40` }}
    >
      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: tier.color }} />
      <span>{tier.name}</span>
      {showRating && <span className="text-slate-400">({rating})</span>}
    </span>
  );
};

interface RatingDistributionChartProps {
  currentUserRating?: number;
}

export const RatingDistributionChart: React.FC<RatingDistributionChartProps> = ({
  currentUserRating = 1500,
}) => {
  const maxCount = Math.max(...RATING_TIERS.map((t) => t.count));
  const currentTier = getRankTier(currentUserRating);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center space-x-2">
            <span>Competitive Rating Distribution</span>
            <span className="text-xs font-mono bg-sky-500/20 text-sky-400 border border-sky-500/30 px-2 py-0.5 rounded">
              ELO / Codeforces Scale
            </span>
          </h3>
          <p className="text-xs text-slate-400 font-mono mt-1">
            Bell curve distribution across active contestants on Dagna
          </p>
        </div>

        {currentUserRating && (
          <div className="flex items-center space-x-3 bg-slate-950 px-3.5 py-2 rounded-xl border border-slate-800">
            <span className="text-xs text-slate-400 font-mono">Your Rating:</span>
            <RankBadge rating={currentUserRating} showRating />
          </div>
        )}
      </div>

      {/* Distribution Bars */}
      <div className="space-y-3 font-mono text-xs">
        {RATING_TIERS.map((tier) => {
          const percentage = Math.round((tier.count / maxCount) * 100);
          const isUserHere = currentUserRating >= tier.min && currentUserRating <= tier.max;

          return (
            <div key={tier.name} className="space-y-1">
              <div className="flex items-center justify-between text-slate-300">
                <div className="flex items-center space-x-2 w-48">
                  <span
                    className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                    style={{ backgroundColor: tier.color }}
                  />
                  <span className={`font-semibold ${isUserHere ? 'text-white' : ''}`}>
                    {tier.name}
                  </span>
                  <span className="text-[11px] text-slate-500">
                    ({tier.min}{tier.max > 3000 ? '+' : `-${tier.max}`})
                  </span>
                </div>

                <div className="flex items-center space-x-3">
                  {isUserHere && (
                    <span className="text-[11px] bg-sky-500/20 text-sky-400 px-2 py-0.5 rounded font-bold animate-pulse">
                      YOU
                    </span>
                  )}
                  <span className="text-slate-400 w-16 text-right font-medium">
                    {tier.count} coders
                  </span>
                </div>
              </div>

              <div className="w-full bg-slate-950 rounded-full h-3.5 p-0.5 border border-slate-800 flex overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700 ease-out"
                  style={{
                    width: `${percentage}%`,
                    backgroundColor: tier.color,
                    boxShadow: isUserHere ? `0 0 10px ${tier.color}80` : 'none',
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Percentile Explainer */}
      <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800/80 flex items-center justify-between text-xs font-mono text-slate-400">
        <span>Active Competitors: ~2,910</span>
        <span>Median Rating: 1,510 (Specialist)</span>
        <span>Top 1%: Grandmaster (2400+)</span>
      </div>
    </div>
  );
};
