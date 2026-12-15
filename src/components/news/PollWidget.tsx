import { useEffect, useState } from 'react';
import { BarChart3 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import type { Poll, PollPosition } from '@/lib/types';

interface PollWidgetProps {
  position?: PollPosition;
}

export const PollWidget = ({ position = 'sidebar' }: PollWidgetProps) => {
  const [poll, setPoll] = useState<Poll | null>(null);
  const [votes, setVotes] = useState<Record<number, number>>({});
  const [hasVoted, setHasVoted] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isVoting, setIsVoting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const fetchPoll = async () => {
      const { data } = await supabase
        .from('polls')
        .select('*')
        .eq('is_active', true)
        .eq('position', position)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (data) {
        const pollData: Poll = {
          ...data,
          options: Array.isArray(data.options) ? data.options as string[] : [],
          position: (data.position || 'sidebar') as PollPosition
        };
        setPoll(pollData);
        
        // Check if user has voted (using localStorage)
        const votedPolls = JSON.parse(localStorage.getItem('votedPolls') || '{}');
        if (votedPolls[data.id]) {
          setHasVoted(true);
        }
        
        // Fetch vote counts
        fetchVotes(data.id);
      }
    };

    const fetchVotes = async (pollId: string) => {
      const { data } = await supabase
        .from('poll_votes')
        .select('option_index')
        .eq('poll_id', pollId);

      if (data) {
        const voteCounts: Record<number, number> = {};
        data.forEach((vote) => {
          voteCounts[vote.option_index] = (voteCounts[vote.option_index] || 0) + 1;
        });
        setVotes(voteCounts);
      }
    };

    fetchPoll();
  }, [position]);

  const handleVote = async () => {
    if (selectedOption === null || !poll) return;
    
    setIsVoting(true);
    
    const { error } = await supabase
      .from('poll_votes')
      .insert({
        poll_id: poll.id,
        option_index: selectedOption,
      });

    if (error) {
      toast({
        title: 'Error',
        description: 'Failed to submit vote',
        variant: 'destructive',
      });
    } else {
      // Save to localStorage
      const votedPolls = JSON.parse(localStorage.getItem('votedPolls') || '{}');
      votedPolls[poll.id] = true;
      localStorage.setItem('votedPolls', JSON.stringify(votedPolls));
      
      setHasVoted(true);
      setVotes(prev => ({
        ...prev,
        [selectedOption]: (prev[selectedOption] || 0) + 1,
      }));
      
      toast({
        title: 'Vote submitted',
        description: 'Thank you for participating!',
      });
    }
    
    setIsVoting(false);
  };

  if (!poll) {
    return null;
  }

  const totalVotes = Object.values(votes).reduce((sum, count) => sum + count, 0);
  
  const isHorizontal = position === 'homepage_top' || position === 'homepage_bottom';

  return (
    <div className={`bg-card border border-border rounded-lg p-4 ${isHorizontal ? 'max-w-2xl mx-auto' : ''}`}>
      <div className="flex items-center gap-2 mb-4">
        <BarChart3 className="h-5 w-5 text-primary" />
        <h3 className="font-bold text-foreground">Poll</h3>
      </div>
      
      <p className="font-medium text-foreground mb-4">{poll.question}</p>
      
      <div className={`${isHorizontal ? 'grid grid-cols-2 md:grid-cols-4 gap-2' : 'space-y-2'}`}>
        {poll.options.map((option, index) => {
          const voteCount = votes[index] || 0;
          const percentage = totalVotes > 0 ? Math.round((voteCount / totalVotes) * 100) : 0;
          
          return (
            <div key={index}>
              {hasVoted ? (
                <div className="relative bg-muted rounded-md overflow-hidden">
                  <div
                    className="absolute inset-0 bg-primary/20"
                    style={{ width: `${percentage}%` }}
                  />
                  <div className="relative flex justify-between items-center p-3">
                    <span className="text-sm font-medium">{option}</span>
                    <span className="text-sm text-muted-foreground">{percentage}%</span>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setSelectedOption(index)}
                  className={`w-full text-left p-3 rounded-md border-2 transition-colors ${
                    selectedOption === index
                      ? 'border-primary bg-primary/10'
                      : 'border-border hover:border-primary/50'
                  }`}
                >
                  <span className="text-sm font-medium">{option}</span>
                </button>
              )}
            </div>
          );
        })}
      </div>
      
      {!hasVoted && (
        <Button
          onClick={handleVote}
          disabled={selectedOption === null || isVoting}
          className={`mt-4 ${isHorizontal ? '' : 'w-full'}`}
        >
          {isVoting ? 'Submitting...' : 'Vote'}
        </Button>
      )}
      
      {hasVoted && (
        <p className="text-xs text-muted-foreground mt-3 text-center">
          {totalVotes} total vote{totalVotes !== 1 ? 's' : ''}
        </p>
      )}
    </div>
  );
};
