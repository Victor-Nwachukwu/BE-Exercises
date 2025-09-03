'use client';

import { useEffect } from 'react';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { useRouter } from 'next/navigation';

type PollOption = {
  id: string;
  text: string;
  votes: number;
};

type PollResultsProps = {
  options: PollOption[];
  totalVotes: number;
};

export default function PollResults({ options, totalVotes }: PollResultsProps) {
  const supabase = createClientComponentClient();
  const router = useRouter();

  useEffect(() => {
    // Subscribe to realtime updates for votes
    const channel = supabase
      .channel('poll-results')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'votes',
      }, () => {
        // Refresh the page to update results
        router.refresh();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, router]);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Results</h2>
        <div className="text-sm text-gray-500">{totalVotes} votes</div>
      </div>

      <div className="space-y-4">
        {options.map((option) => {
          const percentage = totalVotes > 0 ? Math.round((option.votes / totalVotes) * 100) : 0;
          
          return (
            <div key={option.id} className="space-y-1">
              <div className="flex justify-between">
                <span className="text-gray-700">{option.text}</span>
                <span className="text-gray-500">{option.votes} votes ({percentage}%)</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div 
                  className="bg-blue-600 h-2.5 rounded-full" 
                  style={{ width: `${percentage}%` }}
                ></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}