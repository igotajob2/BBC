import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Layout } from '@/components/layout/Layout';
import { ElectionMap } from '@/components/election/ElectionMap';
import { ElectionResults } from '@/components/election/ElectionResults';
import { ElectionSummaryBar } from '@/components/election/ElectionSummaryBar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { US_STATES } from '@/lib/us-states';
import { Skeleton } from '@/components/ui/skeleton';

type RaceType = 'president' | 'governor' | 'senate' | 'representative';

interface Race {
  id: string;
  race_type: string;
  state_code: string;
  district: string | null;
  year: number;
  title: string;
  description: string | null;
  status: string;
  is_projection: boolean;
  reporting_percentage: number;
}

interface Candidate {
  id: string;
  race_id: string;
  name: string;
  party: string;
  party_color: string;
  votes: number;
  vote_percentage: number;
  is_winner: boolean;
  is_incumbent: boolean;
  image_url: string | null;
  display_order: number;
}

interface StateResult {
  id: string;
  race_id: string;
  state_code: string;
  winning_party: string | null;
  winning_candidate_id: string | null;
  margin: number;
  status: string;
  electoral_votes: number;
  total_votes: number;
  reporting_percentage: number;
}

const RACE_TABS: { value: RaceType; label: string; winTarget: number }[] = [
  { value: 'president', label: 'Presidential', winTarget: 270 },
  { value: 'senate', label: 'Senate', winTarget: 51 },
  { value: 'governor', label: 'Governor', winTarget: 26 },
  { value: 'representative', label: 'House', winTarget: 218 },
];

export default function Elections() {
  const [activeTab, setActiveTab] = useState<RaceType>('president');
  const [races, setRaces] = useState<Race[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [stateResults, setStateResults] = useState<StateResult[]>([]);
  const [selectedState, setSelectedState] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      const [racesRes, candidatesRes, resultsRes] = await Promise.all([
        supabase.from('election_races').select('*').order('year', { ascending: false }),
        supabase.from('election_candidates').select('*').order('display_order'),
        supabase.from('election_state_results').select('*'),
      ]);

      if (racesRes.data) setRaces(racesRes.data as Race[]);
      if (candidatesRes.data) setCandidates(candidatesRes.data as Candidate[]);
      if (resultsRes.data) setStateResults(resultsRes.data as StateResult[]);
      setIsLoading(false);
    };
    fetchData();
  }, []);

  const filteredRaces = races.filter(r => r.race_type === activeTab);
  const mainRace = filteredRaces.find(r => r.state_code === 'US') || filteredRaces[0];

  const raceIds = filteredRaces.map(r => r.id);
  const filteredResults = stateResults.filter(sr => raceIds.includes(sr.race_id));
  const filteredCandidates = mainRace
    ? candidates.filter(c => c.race_id === mainRace.id)
    : [];

  // Build party summaries from state results
  const partySummaries = filteredResults.reduce<Record<string, { party: string; count: number; electoralVotes: number }>>((acc, sr) => {
    if (sr.winning_party && (sr.status === 'called' || sr.status === 'likely')) {
      if (!acc[sr.winning_party]) {
        acc[sr.winning_party] = { party: sr.winning_party, count: 0, electoralVotes: 0 };
      }
      acc[sr.winning_party].count += 1;
      acc[sr.winning_party].electoralVotes += sr.electoral_votes;
    }
    return acc;
  }, {});

  const summaryArr = Object.values(partySummaries).sort((a, b) => b.electoralVotes - a.electoralVotes);
  const currentTabConfig = RACE_TABS.find(t => t.value === activeTab)!;

  // State-specific races
  const stateRaces = selectedState
    ? filteredRaces.filter(r => r.state_code === selectedState)
    : [];
  const stateCandidates = stateRaces.flatMap(r => candidates.filter(c => c.race_id === r.id));

  return (
    <>
      <Helmet>
        <title>Election Results & Projections - The Washington Post</title>
        <meta name="description" content="Live election results, projections, and interactive maps for Presidential, Senate, Governor, and House races." />
      </Helmet>
      <Layout>
        <div className="container py-6">
          <div className="mb-6">
            <h1 className="font-headline text-3xl md:text-4xl font-bold text-foreground">
              Election Center
            </h1>
            <p className="text-muted-foreground mt-1">
              Live results and projections for all major races
            </p>
          </div>

          <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v as RaceType); setSelectedState(null); }}>
            <TabsList className="w-full grid grid-cols-4 mb-6">
              {RACE_TABS.map(tab => (
                <TabsTrigger key={tab.value} value={tab.value}>{tab.label}</TabsTrigger>
              ))}
            </TabsList>

            {RACE_TABS.map(tab => (
              <TabsContent key={tab.value} value={tab.value}>
                {isLoading ? (
                  <div className="space-y-4">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-[400px] w-full" />
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Summary Bar */}
                    {summaryArr.length > 0 && (
                      <ElectionSummaryBar
                        partySummaries={summaryArr}
                        totalToWin={tab.winTarget}
                        raceType={tab.value}
                      />
                    )}

                    {/* Map */}
                    <div className="bg-card rounded-xl border border-border p-4 shadow-sm">
                      <div className="flex items-center justify-between mb-2">
                        <h2 className="font-bold text-foreground text-lg">
                          {tab.label} Race Map
                        </h2>
                        {mainRace?.is_projection && (
                          <Badge variant="outline" className="text-amber-600 border-amber-600">Projection</Badge>
                        )}
                      </div>
                      <ElectionMap
                        stateResults={filteredResults}
                        onStateClick={setSelectedState}
                        selectedState={selectedState}
                      />
                      <div className="flex flex-wrap gap-4 mt-3 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <div className="w-3 h-3 rounded-full bg-[#2563eb]" /> Democrat
                        </div>
                        <div className="flex items-center gap-1">
                          <div className="w-3 h-3 rounded-full bg-[#dc2626]" /> Republican
                        </div>
                        <div className="flex items-center gap-1">
                          <div className="w-3 h-3 rounded-full bg-[#d1d5db]" /> Uncalled
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {/* Main race results */}
                      {filteredCandidates.length > 0 && (
                        <ElectionResults
                          candidates={filteredCandidates}
                          title={mainRace?.title || `${tab.label} Race`}
                          reporting={mainRace?.reporting_percentage || 0}
                          status={mainRace?.status}
                        />
                      )}

                      {/* Selected state detail */}
                      {selectedState && (
                        <div className="bg-card rounded-xl border border-border p-4 shadow-sm">
                          <h3 className="font-bold text-foreground mb-3">
                            {US_STATES[selectedState]?.name || selectedState}
                          </h3>
                          {stateRaces.length > 0 ? (
                            <div className="space-y-4">
                              {stateRaces.map(race => {
                                const rc = candidates.filter(c => c.race_id === race.id);
                                return (
                                  <ElectionResults
                                    key={race.id}
                                    candidates={rc}
                                    title={race.title}
                                    reporting={race.reporting_percentage}
                                    status={race.status}
                                  />
                                );
                              })}
                            </div>
                          ) : (
                            <div>
                              {(() => {
                                const sr = filteredResults.find(r => r.state_code === selectedState);
                                return sr ? (
                                  <div className="text-sm space-y-1">
                                    <p>Leading: <span className="font-bold">{sr.winning_party || 'TBD'}</span></p>
                                    <p>Electoral Votes: {sr.electoral_votes}</p>
                                    <p>Margin: {sr.margin}%</p>
                                    <p>Status: <Badge variant="outline">{sr.status}</Badge></p>
                                    <p>Reporting: {sr.reporting_percentage}%</p>
                                  </div>
                                ) : (
                                  <p className="text-muted-foreground text-sm">No data for this state</p>
                                );
                              })()}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* All state races list for non-presidential */}
                    {tab.value !== 'president' && filteredRaces.filter(r => r.state_code !== 'US').length > 0 && (
                      <div className="bg-card rounded-xl border border-border p-4 shadow-sm">
                        <h3 className="font-bold text-foreground mb-4">All {tab.label} Races</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[600px] overflow-y-auto">
                          {filteredRaces
                            .filter(r => r.state_code !== 'US')
                            .map(race => {
                              const rc = candidates.filter(c => c.race_id === race.id);
                              return (
                                <ElectionResults
                                  key={race.id}
                                  candidates={rc}
                                  title={race.title}
                                  reporting={race.reporting_percentage}
                                  status={race.status}
                                />
                              );
                            })}
                        </div>
                      </div>
                    )}

                    {filteredRaces.length === 0 && (
                      <div className="text-center py-12 text-muted-foreground">
                        <p className="text-lg">No {tab.label.toLowerCase()} races found.</p>
                        <p className="text-sm">Check back when election data is available.</p>
                      </div>
                    )}
                  </div>
                )}
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </Layout>
    </>
  );
}
