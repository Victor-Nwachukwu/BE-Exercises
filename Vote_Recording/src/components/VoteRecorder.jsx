import { useMemo, useState } from 'react';
import { createVoteStore, VoteError } from '../services/voteService.js';

export default function VoteRecorder() {
  const store = useMemo(() => createVoteStore(), []);
  const [userId, setUserId] = useState('');
  const [choice, setChoice] = useState('yes');
  const [message, setMessage] = useState('');

  const onSubmit = (e) => {
    e.preventDefault();
    try {
      const result = store.recordVote(userId.trim(), choice);
      setMessage(`Recorded ${result.choice} for ${result.userId}`);
    } catch (err) {
      const code = err instanceof VoteError ? err.code : 'UNKNOWN';
      setMessage(`Error: ${code}`);
    }
  };

  const tally = store.getTally();

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <div className="max-w-xl mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6">Vote Recorder</h1>
        <form onSubmit={onSubmit} aria-label="vote-form" className="space-y-4 bg-white p-6 rounded-lg shadow">
          <div>
            <label htmlFor="userId" className="block text-sm font-medium mb-1">User ID</label>
            <input
              id="userId"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              placeholder="Enter user id"
              className="w-full rounded border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label htmlFor="choice" className="block text-sm font-medium mb-1">Choice</label>
            <select id="choice" value={choice} onChange={(e) => setChoice(e.target.value)} className="w-full rounded border border-gray-300 px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="yes">Yes</option>
              <option value="no">No</option>
              <option value="abstain">Abstain</option>
            </select>
          </div>

          <button type="submit" className="inline-flex items-center justify-center rounded bg-blue-600 px-4 py-2 text-white font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500">
            Record Vote
          </button>
        </form>

        {message && <div role="alert" className="mt-4 rounded border border-gray-200 bg-gray-100 px-4 py-2">{message}</div>}

        <div aria-label="tally" className="mt-6 grid grid-cols-3 gap-3">
          <div className="rounded-lg bg-green-50 p-4 text-center">
            <div className="text-sm text-green-700">Yes</div>
            <div className="text-2xl font-bold text-green-800">{tally.yes}</div>
          </div>
          <div className="rounded-lg bg-red-50 p-4 text-center">
            <div className="text-sm text-red-700">No</div>
            <div className="text-2xl font-bold text-red-800">{tally.no}</div>
          </div>
          <div className="rounded-lg bg-yellow-50 p-4 text-center">
            <div className="text-sm text-yellow-700">Abstain</div>
            <div className="text-2xl font-bold text-yellow-800">{tally.abstain}</div>
          </div>
        </div>
      </div>
    </div>
  );
}


