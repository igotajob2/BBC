import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { PARTY_COLORS } from '@/lib/us-states';

interface Candidate {
  id: string;
  name: string;
  party: string;
  party_color: string;
  votes: number;
  vote_percentage: number;
  is_winner: boolean;
  is_incumbent: boolean;
}

interface ElectionResultsProps {
  candidates: Candidate[];
  title?: string;
  reporting?: number;
  status?: string;
}

export function ElectionResults({ candidates, title, reporting = 0, status = 'active' }: ElectionResultsProps) {
  const sorted = [...candidates].sort((a, b) => b.votes - a.votes);

  return (
    <div className="bg-card rounded-xl border border-border p-4 shadow-sm">
      {title && (
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-foreground">{title}</h3>
          <div className="flex items-center gap-2">
            {status === 'called' && <Badge variant="destructive">Called</Badge>}
            {status === 'active' && <Badge className="bg-green-600">Live</Badge>}
            {status === 'upcoming' && <Badge variant="secondary">Upcoming</Badge>}
          </div>
        </div>
      )}

      {reporting > 0 && (
        <p className="text-xs text-muted-foreground mb-3">{reporting}% reporting</p>
      )}

      <div className="space-y-3">
        {sorted.map((candidate) => (
          <div key={candidate.id} className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: PARTY_COLORS[candidate.party] || candidate.party_color }}
                />
                <span className="font-medium text-foreground">
                  {candidate.name}
                  {candidate.is_incumbent && <span className="text-xs text-muted-foreground ml-1">(i)</span>}
                </span>
                <span className="text-xs text-muted-foreground">({candidate.party})</span>
                {candidate.is_winner && (
                  <Badge variant="default" className="text-xs py-0 px-1.5 bg-green-600">✓</Badge>
                )}
              </div>
              <div className="text-right">
                <span className="font-bold text-foreground">{candidate.vote_percentage}%</span>
                <span className="text-xs text-muted-foreground ml-2">
                  {candidate.votes.toLocaleString()}
                </span>
              </div>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${candidate.vote_percentage}%`,
                  backgroundColor: PARTY_COLORS[candidate.party] || candidate.party_color,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
