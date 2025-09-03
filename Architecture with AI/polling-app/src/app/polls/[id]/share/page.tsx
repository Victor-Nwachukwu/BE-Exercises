'use client';

import { useEffect, useState } from 'react';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { useRouter } from 'next/navigation';
import QRCode from 'qrcode.react';

export default function SharePoll({ params }: { params: { id: string } }) {
  const [poll, setPoll] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const supabase = createClientComponentClient();
  const pollId = params.id;
  
  // Generate the poll URL
  const pollUrl = typeof window !== 'undefined' 
    ? `${window.location.origin}/polls/${pollId}` 
    : '';

  useEffect(() => {
    const fetchPoll = async () => {
      try {
        // Get poll data
        const { data, error } = await supabase
          .from('polls')
          .select('*')
          .eq('id', pollId)
          .single();

        if (error) throw error;
        setPoll(data);
      } catch (err: any) {
        console.error('Error fetching poll:', err);
        setError(err.message || 'Failed to load poll');
      } finally {
        setLoading(false);
      }
    };

    fetchPoll();
  }, [pollId, supabase]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(pollUrl)
      .then(() => {
        alert('Poll URL copied to clipboard!');
      })
      .catch((err) => {
        console.error('Failed to copy URL:', err);
      });
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto p-6 text-center">
        <p>Loading...</p>
      </div>
    );
  }

  if (error || !poll) {
    return (
      <div className="max-w-3xl mx-auto p-6">
        <div className="bg-red-50 text-red-600 p-4 rounded-md">
          {error || 'Poll not found'}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-3xl font-bold text-gray-800 mb-2">{poll.title}</h1>
      <p className="text-gray-600 mb-8">Share this poll with others</p>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 text-center">
        <div className="mb-6 flex justify-center">
          <div className="p-4 bg-white rounded-lg inline-block">
            <QRCode value={pollUrl} size={200} />
          </div>
        </div>

        <div className="mb-6">
          <p className="text-gray-700 mb-2">Poll URL:</p>
          <div className="flex">
            <input
              type="text"
              value={pollUrl}
              readOnly
              className="flex-1 rounded-l-md border border-gray-300 px-3 py-2 bg-gray-50"
            />
            <button
              onClick={copyToClipboard}
              className="rounded-r-md bg-blue-600 px-4 text-white font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              Copy
            </button>
          </div>
        </div>

        <div className="mt-8">
          <button
            onClick={() => router.push(`/polls/${pollId}`)}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            Back to Poll
          </button>
        </div>
      </div>
    </div>
  );
}