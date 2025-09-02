'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';

// Mock data for a single poll
const mockPoll = {
  id: '1',
  title: 'Favorite Programming Language',
  description: 'What is your favorite programming language?',
  options: [
    { id: '1', text: 'JavaScript', votes: 42 },
    { id: '2', text: 'Python', votes: 38 },
    { id: '3', text: 'Java', votes: 25 },
    { id: '4', text: 'C#', votes: 18 },
    { id: '5', text: 'Go', votes: 22 },
  ],
  totalVotes: 145,
  createdBy: 'John Doe',
  createdAt: '2023-06-15',
};

export default function PollDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isVoting, setIsVoting] = useState(false);
  const [hasVoted, setHasVoted] = useState(false);
  
  // In a real app, we would fetch the poll data based on params.id
  const poll = mockPoll;
  
  const handleVote = () => {
    if (!selectedOption) return;
    
    setIsVoting(true);
    
    // Simulate API call
    setTimeout(() => {
      setIsVoting(false);
      setHasVoted(true);
      // In a real app, we would update the poll data
    }, 1000);
  };
  
  const calculatePercentage = (votes: number) => {
    return Math.round((votes / poll.totalVotes) * 100);
  };
  
  return (
    <div className="container py-10">
      <Button 
        variant="outline" 
        className="mb-6"
        onClick={() => router.back()}
      >
        Back to Polls
      </Button>
      
      <Card className="max-w-3xl mx-auto">
        <CardHeader>
          <CardTitle className="text-2xl">{poll.title}</CardTitle>
          <CardDescription>{poll.description}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {poll.options.map((option) => (
              <div key={option.id} className="space-y-2">
                <div className="flex items-center gap-2">
                  {!hasVoted ? (
                    <input
                      type="radio"
                      id={option.id}
                      name="poll-option"
                      value={option.id}
                      checked={selectedOption === option.id}
                      onChange={() => setSelectedOption(option.id)}
                      className="h-4 w-4"
                    />
                  ) : null}
                  <label 
                    htmlFor={option.id} 
                    className={`flex-grow ${hasVoted ? 'font-medium' : ''}`}
                  >
                    {option.text}
                  </label>
                  {hasVoted && (
                    <span className="text-sm font-medium">
                      {calculatePercentage(option.votes)}%
                    </span>
                  )}
                </div>
                
                {hasVoted && (
                  <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
                    <div 
                      className="bg-primary h-2.5 rounded-full" 
                      style={{ width: `${calculatePercentage(option.votes)}%` }}
                    ></div>
                  </div>
                )}
              </div>
            ))}
          </div>
          
          {!hasVoted && (
            <Button 
              className="mt-6 w-full" 
              disabled={!selectedOption || isVoting}
              onClick={handleVote}
            >
              {isVoting ? 'Submitting...' : 'Submit Vote'}
            </Button>
          )}
          
          {hasVoted && (
            <div className="mt-6 text-center text-sm text-gray-500">
              Thank you for voting! Total votes: {poll.totalVotes}
            </div>
          )}
        </CardContent>
        <CardFooter className="text-sm text-gray-500 justify-between border-t pt-4">
          <div>Created by {poll.createdBy}</div>
          <div>Created on {poll.createdAt}</div>
        </CardFooter>
      </Card>
    </div>
  );
}