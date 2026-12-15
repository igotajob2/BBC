import { PARTY_COLORS } from '@/lib/us-states';

interface PartySummary {
  party: string;
  count: number;
  electoralVotes: number;
}

interface ElectionSummaryBarProps {
  partySummaries: PartySummary[];
  totalToWin?: number;
  raceType?: string;
}

export function ElectionSummaryBar({ partySummaries, totalToWin = 270, raceType = 'president' }: ElectionSummaryBarProps) {
  const total = partySummaries.reduce((sum, p) => sum + (raceType === 'president' ? p.electoralVotes : p.count), 0);
  const label = raceType === 'president' ? 'Electoral Votes' : 'Seats';
  const winLabel = raceType === 'president' ? `${totalToWin} to win` : `${totalToWin} for majority`;

  return (
    <div className="bg-card rounded-xl border border-border p-4 shadow-sm">
      <div className="flex justify-between items-center mb-2">
        {partySummaries.slice(0, 2).map((ps) => (
          <div key={ps.party} className="text-center">
            <p className="text-2xl font-bold" style={{ color: PARTY_COLORS[ps.party] || '#808080' }}>
              {raceType === 'president' ? ps.electoralVotes : ps.count}
            </p>
            <p className="text-xs text-muted-foreground">{ps.party}</p>
          </div>
        ))}
      </div>

      <div className="relative h-6 bg-muted rounded-full overflow-hidden flex">
        {partySummaries.map((ps) => {
          const value = raceType === 'president' ? ps.electoralVotes : ps.count;
          const pct = total > 0 ? (value / (raceType === 'president' ? 538 : total + 20)) * 100 : 0;
          return (
            <div
              key={ps.party}
              className="h-full transition-all duration-500"
              style={{
                width: `${pct}%`,
                backgroundColor: PARTY_COLORS[ps.party] || '#808080',
              }}
            />
          );
        })}
      </div>

      <p className="text-center text-xs text-muted-foreground mt-2">
        {label} • {winLabel}
      </p>
    </div>
  );
}
