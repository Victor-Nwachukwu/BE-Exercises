import { createServerComponentClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';

export default async function Dashboard() {
  const supabase = createServerComponentClient({ cookies });
  
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    redirect('/login');
  }

  // Fetch user's polls
  // This is a placeholder - we'll implement the actual database query later
  const { data: polls, error } = await supabase
    .from('polls')
    .select('*')
    .eq('user_id', session.user.id)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching polls:', error);
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Your Polls</h1>
        <Link 
          href="/polls/create" 
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Create New Poll
        </Link>
      </div>

      {polls && polls.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {polls.map((poll) => (
            <div key={poll.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
              <h3 className="text-xl font-semibold mb-2 truncate">{poll.title}</h3>
              <p className="text-gray-500 text-sm mb-4">
                Created: {new Date(poll.created_at).toLocaleDateString()}
              </p>
              <div className="text-sm text-gray-600 mb-4">
                {poll.total_votes ?? 0} votes
              </div>
              <div className="flex space-x-2">
                <Link 
                  href={`/polls/${poll.id}`}
                  className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                >
                  View Results
                </Link>
                <span className="text-gray-300">|</span>
                <Link 
                  href={`/polls/${poll.id}/share`}
                  className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                >
                  Share
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-gray-50 rounded-xl">
          <h3 className="text-xl font-medium text-gray-600 mb-2">No polls yet</h3>
          <p className="text-gray-500 mb-6">Create your first poll to get started</p>
          <Link 
            href="/polls/create" 
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Create New Poll
          </Link>
        </div>
      )}
    </div>
  );
}