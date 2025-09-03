'use client';

import { useState } from 'react';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { useRouter } from 'next/navigation';

type PollOption = {
  id: string;
  text: string;
  position: number;
  poll_id: string;
};

type VotingInterfaceProps = {
  pollId: string;
  options: PollOption[];
  userId: string;
};

export default function VotingInterface({ pollId, options, userId }: VotingInterfaceProps) {
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const supabase = createClientComponentClient();

  const handleVote = async () => {
    if (!selectedOption) {
      setError('Please select an option');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Insert vote
      const { error: voteError } = await supabase
        .from('votes')
        .insert([
          {
            poll_id: pollId,
            option_id: selectedOption,
            user_id: userId,
          },
        ]);

      if (voteError) {
        throw voteError;
      }

      // Refresh the page to show results
      router.refresh();
    } catch (err: any) {
      console.error('Error submitting vote:', err);
      setError(err.message || 'Failed to submit vote');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <h2 className="text-xl font-semibold mb-4">Cast Your Vote</h2>

      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded-md mb-4 text-sm">
          {error}
        </div>
      )}

      <div className="space-y-3 mb-6">
        {options.map((option) => (
          <div key={option.id} className="flex items-center">
            <input
              type="radio"
              id={`option-${option.id}`}
              name="poll-option"
              value={option.id}
              checked={selectedOption === option.id}
              onChange={() => setSelectedOption(option.id)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
            />
            <label
              htmlFor={`option-${option.id}`}
              className="ml-3 block text-gray-700 cursor-pointer py-2"
            >
              {option.text}
            </label>
          </div>
        ))}
      </div>

      <button
        onClick={handleVote}
        disabled={loading || !selectedOption}
        className="w-full rounded-md bg-blue-600 py-2 px-4 text-white font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-75"
      >
        {loading ? 'Submitting...' : 'Submit Vote'}
      </button>
    </div>
  );
}