import { createServerComponentClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import VotingInterface from '@/components/VotingInterface';
import PollResults from '@/components/PollResults';

export default async function PollPage({ params }: { params: { id: string } }) {
  const supabase = createServerComponentClient({ cookies });
  const pollId = params.id;

  // Get poll data
  const { data: poll, error: pollError } = await supabase
    .from('polls')
    .select('*')
    .eq('id', pollId)
    .single();

  if (pollError || !poll) {
    notFound();
  }

  // Get poll options
  const { data: options, error: optionsError } = await supabase
    .from('poll_options')
    .select('*')
    .eq('poll_id', pollId)
    .order('position');

  if (optionsError) {
    console.error('Error fetching poll options:', optionsError);
  }

  // Get current user (if authenticated)
  const { data: { session } } = await supabase.auth.getSession();
  const userId = session?.user?.id;

  // Check if user has already voted
  let hasVoted = false;
  if (userId) {
    const { data: vote, error: voteError } = await supabase
      .from('votes')
      .select('id')
      .eq('poll_id', pollId)
      .eq('user_id', userId)
      .maybeSingle();

    if (!voteError && vote) {
      hasVoted = true;
    }
  }

  // Get vote counts for each option
  const { data: voteCounts, error: voteCountError } = await supabase
    .from('poll_options')
    .select(`
      id,
      text,
      votes:votes(count)
    `)
    .eq('poll_id', pollId)
    .order('position');

  if (voteCountError) {
    console.error('Error fetching vote counts:', voteCountError);
  }

  // Format vote counts for display
  const formattedOptions = voteCounts?.map(option => ({
    id: option.id,
    text: option.text,
    votes: option.votes[0]?.count || 0
  })) || [];

  // Calculate total votes
  const totalVotes = formattedOptions.reduce((sum, option) => sum + option.votes, 0);

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-3xl font-bold text-gray-800 mb-2">{poll.title}</h1>
      
      {poll.description && (
        <p className="text-gray-600 mb-8">{poll.description}</p>
      )}

      {hasVoted || !userId ? (
        <PollResults options={formattedOptions} totalVotes={totalVotes} />
      ) : (
        <VotingInterface pollId={pollId} options={options || []} userId={userId} />
      )}
    </div>
  );
}