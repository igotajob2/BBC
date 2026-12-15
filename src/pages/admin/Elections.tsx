import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { AdminGuard } from '@/components/admin/AdminGuard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { US_STATES, PARTY_COLORS } from '@/lib/us-states';
import { toast } from 'sonner';
import { Plus, Trash2, Trophy, Edit, MapPin } from 'lucide-react';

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
  display_order: number;
}

interface StateResult {
  id: string;
  race_id: string;
  state_code: string;
  winning_party: string | null;
  status: string;
  electoral_votes: number;
  total_votes: number;
  reporting_percentage: number;
  margin: number;
}

const RACE_TYPES = ['president', 'governor', 'senate', 'representative'];
const STATUS_OPTIONS = ['upcoming', 'active', 'called', 'certified'];
const STATE_STATUS_OPTIONS = ['pending', 'leaning', 'likely', 'called'];
const PARTIES = ['Democrat', 'Republican', 'Independent', 'Libertarian', 'Green'];

export default function AdminElections() {
  const [races, setRaces] = useState<Race[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [stateResults, setStateResults] = useState<StateResult[]>([]);
  const [selectedRace, setSelectedRace] = useState<Race | null>(null);
  const [showRaceDialog, setShowRaceDialog] = useState(false);
  const [showCandidateDialog, setShowCandidateDialog] = useState(false);
  const [showStateDialog, setShowStateDialog] = useState(false);
  const [activeTab, setActiveTab] = useState('races');

  // Race form
  const [raceForm, setRaceForm] = useState({
    race_type: 'president',
    state_code: 'US',
    year: new Date().getFullYear(),
    title: '',
    description: '',
    status: 'upcoming',
    is_projection: false,
    reporting_percentage: 0,
  });

  // Candidate form
  const [candidateForm, setCandidateForm] = useState({
    name: '',
    party: 'Democrat',
    votes: 0,
    vote_percentage: 0,
    is_winner: false,
    is_incumbent: false,
  });

  // State result form
  const [stateForm, setStateForm] = useState({
    state_code: 'AL',
    winning_party: '',
    status: 'pending',
    electoral_votes: 0,
    total_votes: 0,
    reporting_percentage: 0,
    margin: 0,
  });

  const [editingRace, setEditingRace] = useState<string | null>(null);

  const fetchAll = async () => {
    const [r, c, s] = await Promise.all([
      supabase.from('election_races').select('*').order('year', { ascending: false }),
      supabase.from('election_candidates').select('*').order('display_order'),
      supabase.from('election_state_results').select('*'),
    ]);
    if (r.data) setRaces(r.data as Race[]);
    if (c.data) setCandidates(c.data as Candidate[]);
    if (s.data) setStateResults(s.data as StateResult[]);
  };

  useEffect(() => { fetchAll(); }, []);

  const handleCreateRace = async () => {
    const { error } = await supabase.from('election_races').insert({
      race_type: raceForm.race_type,
      state_code: raceForm.state_code,
      year: raceForm.year,
      title: raceForm.title,
      description: raceForm.description || null,
      status: raceForm.status,
      is_projection: raceForm.is_projection,
      reporting_percentage: raceForm.reporting_percentage,
    });
    if (error) { toast.error(error.message); return; }
    toast.success('Race created');
    setShowRaceDialog(false);
    setRaceForm({ race_type: 'president', state_code: 'US', year: new Date().getFullYear(), title: '', description: '', status: 'upcoming', is_projection: false, reporting_percentage: 0 });
    fetchAll();
  };

  const handleUpdateRace = async (raceId: string, updates: Partial<Race>) => {
    const { error } = await supabase.from('election_races').update(updates).eq('id', raceId);
    if (error) { toast.error(error.message); return; }
    toast.success('Race updated');
    fetchAll();
  };

  const handleDeleteRace = async (raceId: string) => {
    if (!confirm('Delete this race and all its data?')) return;
    await supabase.from('election_races').delete().eq('id', raceId);
    toast.success('Race deleted');
    if (selectedRace?.id === raceId) setSelectedRace(null);
    fetchAll();
  };

  const handleAddCandidate = async () => {
    if (!selectedRace) return;
    const { error } = await supabase.from('election_candidates').insert({
      race_id: selectedRace.id,
      name: candidateForm.name,
      party: candidateForm.party,
      party_color: PARTY_COLORS[candidateForm.party] || '#808080',
      votes: candidateForm.votes,
      vote_percentage: candidateForm.vote_percentage,
      is_winner: candidateForm.is_winner,
      is_incumbent: candidateForm.is_incumbent,
    });
    if (error) { toast.error(error.message); return; }
    toast.success('Candidate added');
    setShowCandidateDialog(false);
    setCandidateForm({ name: '', party: 'Democrat', votes: 0, vote_percentage: 0, is_winner: false, is_incumbent: false });
    fetchAll();
  };

  const handleDeleteCandidate = async (id: string) => {
    await supabase.from('election_candidates').delete().eq('id', id);
    toast.success('Candidate removed');
    fetchAll();
  };

  const handleToggleWinner = async (candidateId: string, isWinner: boolean) => {
    await supabase.from('election_candidates').update({ is_winner: isWinner }).eq('id', candidateId);
    fetchAll();
  };

  const handleAddStateResult = async () => {
    if (!selectedRace) return;
    const { error } = await supabase.from('election_state_results').upsert({
      race_id: selectedRace.id,
      state_code: stateForm.state_code,
      winning_party: stateForm.winning_party || null,
      status: stateForm.status,
      electoral_votes: stateForm.electoral_votes || US_STATES[stateForm.state_code]?.electoralVotes || 0,
      total_votes: stateForm.total_votes,
      reporting_percentage: stateForm.reporting_percentage,
      margin: stateForm.margin,
    }, { onConflict: 'race_id,state_code' });
    if (error) { toast.error(error.message); return; }
    toast.success('State result saved');
    setShowStateDialog(false);
    setStateForm({ state_code: 'AL', winning_party: '', status: 'pending', electoral_votes: 0, total_votes: 0, reporting_percentage: 0, margin: 0 });
    fetchAll();
  };

  const handleDeleteStateResult = async (id: string) => {
    await supabase.from('election_state_results').delete().eq('id', id);
    toast.success('State result removed');
    fetchAll();
  };

  const raceCandidates = selectedRace ? candidates.filter(c => c.race_id === selectedRace.id) : [];
  const raceStateResults = selectedRace ? stateResults.filter(s => s.race_id === selectedRace.id) : [];

  return (
    <AdminGuard>
      <Helmet><title>Elections Management - Admin</title></Helmet>
      <AdminLayout title="Elections Management">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="races">Races</TabsTrigger>
            <TabsTrigger value="manage">Manage Race</TabsTrigger>
          </TabsList>

          <TabsContent value="races" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold text-foreground">All Races</h2>
              <Dialog open={showRaceDialog} onOpenChange={setShowRaceDialog}>
                <DialogTrigger asChild>
                  <Button><Plus className="h-4 w-4 mr-2" /> New Race</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader><DialogTitle>Create Election Race</DialogTitle></DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label>Title</Label>
                      <Input value={raceForm.title} onChange={e => setRaceForm(p => ({ ...p, title: e.target.value }))} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Race Type</Label>
                        <Select value={raceForm.race_type} onValueChange={v => setRaceForm(p => ({ ...p, race_type: v }))}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            {RACE_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Year</Label>
                        <Input type="number" value={raceForm.year} onChange={e => setRaceForm(p => ({ ...p, year: parseInt(e.target.value) }))} />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>State Code</Label>
                        <Select value={raceForm.state_code} onValueChange={v => setRaceForm(p => ({ ...p, state_code: v }))}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="US">US (National)</SelectItem>
                            {Object.entries(US_STATES).map(([code, s]) => (
                              <SelectItem key={code} value={code}>{s.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Status</Label>
                        <Select value={raceForm.status} onValueChange={v => setRaceForm(p => ({ ...p, status: v }))}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            {STATUS_OPTIONS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch checked={raceForm.is_projection} onCheckedChange={v => setRaceForm(p => ({ ...p, is_projection: v }))} />
                      <Label>Is Projection</Label>
                    </div>
                    <Button onClick={handleCreateRace} className="w-full">Create Race</Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <div className="space-y-2">
              {races.map(race => (
                <div
                  key={race.id}
                  className={`flex items-center justify-between p-4 rounded-lg border cursor-pointer transition-colors ${
                    selectedRace?.id === race.id ? 'border-primary bg-primary/5' : 'border-border bg-card hover:bg-muted/50'
                  }`}
                  onClick={() => { setSelectedRace(race); setActiveTab('manage'); }}
                >
                  <div className="flex items-center gap-3">
                    <Badge variant="outline">{race.race_type}</Badge>
                    <div>
                      <p className="font-medium text-foreground">{race.title}</p>
                      <p className="text-xs text-muted-foreground">{race.year} • {race.state_code}</p>
                    </div>
                    {race.is_projection && <Badge variant="secondary">Projection</Badge>}
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={
                      race.status === 'active' ? 'bg-green-600' :
                      race.status === 'called' ? 'bg-red-600' :
                      race.status === 'certified' ? 'bg-blue-600' : ''
                    }>{race.status}</Badge>
                    <Button size="sm" variant="ghost" onClick={e => { e.stopPropagation(); handleDeleteRace(race.id); }}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
              {races.length === 0 && (
                <p className="text-center py-8 text-muted-foreground">No races yet. Create one to get started.</p>
              )}
            </div>
          </TabsContent>

          <TabsContent value="manage" className="space-y-6">
            {!selectedRace ? (
              <p className="text-center py-8 text-muted-foreground">Select a race from the Races tab first.</p>
            ) : (
              <>
                {/* Race details */}
                <div className="bg-card rounded-xl border border-border p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-lg font-bold text-foreground">{selectedRace.title}</h2>
                    <div className="flex items-center gap-2">
                      <Select
                        value={selectedRace.status}
                        onValueChange={v => handleUpdateRace(selectedRace.id, { status: v })}
                      >
                        <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {STATUS_OPTIONS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="flex gap-4 text-sm text-muted-foreground">
                    <span>Type: {selectedRace.race_type}</span>
                    <span>Year: {selectedRace.year}</span>
                    <span>State: {selectedRace.state_code}</span>
                  </div>
                  <div className="mt-3 flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <Label className="text-xs">Reporting %</Label>
                      <Input
                        type="number"
                        className="w-20 h-8"
                        value={selectedRace.reporting_percentage}
                        onChange={e => handleUpdateRace(selectedRace.id, { reporting_percentage: parseFloat(e.target.value) || 0 })}
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={selectedRace.is_projection}
                        onCheckedChange={v => handleUpdateRace(selectedRace.id, { is_projection: v })}
                      />
                      <Label className="text-xs">Projection</Label>
                    </div>
                  </div>
                </div>

                {/* Candidates */}
                <div className="bg-card rounded-xl border border-border p-4">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-foreground">Candidates</h3>
                    <Dialog open={showCandidateDialog} onOpenChange={setShowCandidateDialog}>
                      <DialogTrigger asChild>
                        <Button size="sm"><Plus className="h-4 w-4 mr-1" /> Add Candidate</Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader><DialogTitle>Add Candidate</DialogTitle></DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <Label>Name</Label>
                            <Input value={candidateForm.name} onChange={e => setCandidateForm(p => ({ ...p, name: e.target.value }))} />
                          </div>
                          <div>
                            <Label>Party</Label>
                            <Select value={candidateForm.party} onValueChange={v => setCandidateForm(p => ({ ...p, party: v }))}>
                              <SelectTrigger><SelectValue /></SelectTrigger>
                              <SelectContent>
                                {PARTIES.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div><Label>Votes</Label><Input type="number" value={candidateForm.votes} onChange={e => setCandidateForm(p => ({ ...p, votes: parseInt(e.target.value) || 0 }))} /></div>
                            <div><Label>Vote %</Label><Input type="number" step="0.01" value={candidateForm.vote_percentage} onChange={e => setCandidateForm(p => ({ ...p, vote_percentage: parseFloat(e.target.value) || 0 }))} /></div>
                          </div>
                          <div className="flex gap-4">
                            <div className="flex items-center gap-2">
                              <Switch checked={candidateForm.is_incumbent} onCheckedChange={v => setCandidateForm(p => ({ ...p, is_incumbent: v }))} />
                              <Label>Incumbent</Label>
                            </div>
                            <div className="flex items-center gap-2">
                              <Switch checked={candidateForm.is_winner} onCheckedChange={v => setCandidateForm(p => ({ ...p, is_winner: v }))} />
                              <Label>Winner</Label>
                            </div>
                          </div>
                          <Button onClick={handleAddCandidate} className="w-full">Add Candidate</Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>

                  <div className="space-y-2">
                    {raceCandidates.map(c => (
                      <div key={c.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                        <div className="flex items-center gap-3">
                          <div className="w-4 h-4 rounded-full" style={{ backgroundColor: PARTY_COLORS[c.party] || c.party_color }} />
                          <div>
                            <span className="font-medium text-foreground">{c.name}</span>
                            <span className="text-xs text-muted-foreground ml-2">({c.party})</span>
                            {c.is_incumbent && <Badge variant="secondary" className="ml-2 text-xs">Incumbent</Badge>}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-bold text-foreground">{c.vote_percentage}%</span>
                          <span className="text-xs text-muted-foreground">{c.votes.toLocaleString()} votes</span>
                          <Button
                            size="sm"
                            variant={c.is_winner ? 'default' : 'outline'}
                            className={c.is_winner ? 'bg-green-600' : ''}
                            onClick={() => handleToggleWinner(c.id, !c.is_winner)}
                          >
                            <Trophy className="h-3 w-3" />
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => handleDeleteCandidate(c.id)}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </div>
                    ))}
                    {raceCandidates.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No candidates added yet.</p>}
                  </div>
                </div>

                {/* State Results */}
                <div className="bg-card rounded-xl border border-border p-4">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-foreground">State Results</h3>
                    <Dialog open={showStateDialog} onOpenChange={setShowStateDialog}>
                      <DialogTrigger asChild>
                        <Button size="sm"><MapPin className="h-4 w-4 mr-1" /> Add State</Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader><DialogTitle>Add/Update State Result</DialogTitle></DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <Label>State</Label>
                            <Select value={stateForm.state_code} onValueChange={v => setStateForm(p => ({ ...p, state_code: v, electoral_votes: US_STATES[v]?.electoralVotes || 0 }))}>
                              <SelectTrigger><SelectValue /></SelectTrigger>
                              <SelectContent>
                                {Object.entries(US_STATES).map(([code, s]) => (
                                  <SelectItem key={code} value={code}>{s.name}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <Label>Winning Party</Label>
                              <Select value={stateForm.winning_party} onValueChange={v => setStateForm(p => ({ ...p, winning_party: v }))}>
                                <SelectTrigger><SelectValue placeholder="Select party" /></SelectTrigger>
                                <SelectContent>
                                  {PARTIES.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <Label>Status</Label>
                              <Select value={stateForm.status} onValueChange={v => setStateForm(p => ({ ...p, status: v }))}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                  {STATE_STATUS_OPTIONS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          <div className="grid grid-cols-3 gap-4">
                            <div><Label>Electoral Votes</Label><Input type="number" value={stateForm.electoral_votes} onChange={e => setStateForm(p => ({ ...p, electoral_votes: parseInt(e.target.value) || 0 }))} /></div>
                            <div><Label>Total Votes</Label><Input type="number" value={stateForm.total_votes} onChange={e => setStateForm(p => ({ ...p, total_votes: parseInt(e.target.value) || 0 }))} /></div>
                            <div><Label>Margin %</Label><Input type="number" step="0.01" value={stateForm.margin} onChange={e => setStateForm(p => ({ ...p, margin: parseFloat(e.target.value) || 0 }))} /></div>
                          </div>
                          <div>
                            <Label>Reporting %</Label>
                            <Input type="number" step="0.01" value={stateForm.reporting_percentage} onChange={e => setStateForm(p => ({ ...p, reporting_percentage: parseFloat(e.target.value) || 0 }))} />
                          </div>
                          <Button onClick={handleAddStateResult} className="w-full">Save State Result</Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 max-h-[400px] overflow-y-auto">
                    {raceStateResults.map(sr => (
                      <div key={sr.id} className="flex items-center justify-between p-2 rounded bg-muted/50 text-sm">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: sr.winning_party ? PARTY_COLORS[sr.winning_party] || '#808080' : '#d1d5db' }} />
                          <span className="font-medium text-foreground">{US_STATES[sr.state_code]?.abbr || sr.state_code}</span>
                          <Badge variant="outline" className="text-xs">{sr.status}</Badge>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">{sr.electoral_votes} EV</span>
                          <Button size="sm" variant="ghost" className="h-6 w-6 p-0" onClick={() => handleDeleteStateResult(sr.id)}>
                            <Trash2 className="h-3 w-3 text-destructive" />
                          </Button>
                        </div>
                      </div>
                    ))}
                    {raceStateResults.length === 0 && <p className="text-sm text-muted-foreground col-span-full text-center py-4">No state results yet.</p>}
                  </div>
                </div>
              </>
            )}
          </TabsContent>
        </Tabs>
      </AdminLayout>
    </AdminGuard>
  );
}
