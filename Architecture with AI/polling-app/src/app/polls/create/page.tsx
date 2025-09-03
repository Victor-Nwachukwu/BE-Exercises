'use client';

import { useState, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';

// Types
type PollOption = {
  id: string;
  text: string;
};

// Constants
const MIN_OPTIONS = 2;
const INITIAL_OPTIONS: PollOption[] = [
  { id: '1', text: '' },
  { id: '2', text: '' },
];

// Validation messages
const VALIDATION_MESSAGES = {
  TITLE_REQUIRED: 'Please enter a poll title',
  OPTIONS_REQUIRED: 'All options must have text',
  MIN_OPTIONS_REQUIRED: 'A poll must have at least 2 options',
  CREATE_FAILED: 'Failed to create poll',
} as const;

export default function CreatePoll() {
  // State management
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [options, setOptions] = useState<PollOption[]>(INITIAL_OPTIONS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Hooks
  const router = useRouter();
  const supabase = createClientComponentClient();

  // Memoized validation
  const isFormValid = useMemo(() => {
    return title.trim() && options.every(option => option.text.trim());
  }, [title, options]);

  // Optimized option management functions
  const addOption = useCallback(() => {
    setOptions(prevOptions => [
      ...prevOptions,
      { id: `${Date.now()}`, text: '' }, // Use timestamp for unique IDs
    ]);
    setError(null);
  }, []);

  const removeOption = useCallback((id: string) => {
    if (options.length <= MIN_OPTIONS) {
      setError(VALIDATION_MESSAGES.MIN_OPTIONS_REQUIRED);
      return;
    }
    setOptions(prevOptions => prevOptions.filter(option => option.id !== id));
    setError(null);
  }, [options.length]);

  const updateOptionText = useCallback((id: string, text: string) => {
    setOptions(prevOptions =>
      prevOptions.map(option =>
        option.id === id ? { ...option, text } : option
      )
    );
  }, []);

  // Form validation helper
  const validateForm = useCallback(() => {
    if (!title.trim()) {
      setError(VALIDATION_MESSAGES.TITLE_REQUIRED);
      return false;
    }

    if (options.some(option => !option.text.trim())) {
      setError(VALIDATION_MESSAGES.OPTIONS_REQUIRED);
      return false;
    }

    return true;
  }, [title, options]);

  // Optimized form submission handler
  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Validate form
    if (!validateForm()) {
      setLoading(false);
      return;
    }

    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        router.push('/login');
        return;
      }

      // Insert poll
      const { data: poll, error: pollError } = await supabase
        .from('polls')
        .insert([
          {
            title: title.trim(),
            description: description.trim(),
            user_id: user.id,
          },
        ])
        .select()
        .single();

      if (pollError) {
        throw pollError;
      }

      // Insert options
      const { error: optionsError } = await supabase
        .from('poll_options')
        .insert(
          options.map((option, index) => ({
            poll_id: poll.id,
            text: option.text.trim(),
            position: index,
          }))
        );

      if (optionsError) {
        throw optionsError;
      }

      // Redirect to the poll page
      router.push(`/polls/${poll.id}`);
    } catch (err: any) {
      console.error('Error creating poll:', err);
      setError(err.message || VALIDATION_MESSAGES.CREATE_FAILED);
    } finally {
      setLoading(false);
    }
  }, [title, description, options, validateForm, supabase, router]);

  return (
    <div className="max-w-3xl mx-auto p-6 bg-white min-h-screen">
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-8 shadow-sm">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Create New Poll</h1>
        <p className="text-gray-600 mb-8">Share your question and gather opinions from others</p>

        {error && (
          <div 
            className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-6 flex items-center"
            role="alert"
            aria-live="polite"
          >
            <svg className="w-5 h-5 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          {/* Poll Title */}
          <div className="space-y-2">
            <label 
              htmlFor="title" 
              className="block text-sm font-semibold text-gray-700"
            >
              Poll Title *
            </label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 shadow-sm transition-all duration-200 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 hover:border-gray-400"
              placeholder="What's your question?"
              required
              aria-describedby="title-help"
            />
            <p id="title-help" className="text-xs text-gray-500">
              Make your question clear and engaging
            </p>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <label 
              htmlFor="description" 
              className="block text-sm font-semibold text-gray-700"
            >
              Description (optional)
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 shadow-sm transition-all duration-200 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 hover:border-gray-400 resize-none"
              placeholder="Add more context or background information..."
              rows={3}
              aria-describedby="description-help"
            />
            <p id="description-help" className="text-xs text-gray-500">
              Provide additional context to help people understand your poll
            </p>
          </div>

          {/* Poll Options */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <label className="block text-sm font-semibold text-gray-700">
                Poll Options *
              </label>
              <button
                type="button"
                onClick={addOption}
                className="inline-flex items-center px-3 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 hover:text-blue-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
                aria-label="Add new poll option"
              >
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add Option
              </button>
            </div>

            <div className="space-y-3" role="group" aria-label="Poll options">
              {options.map((option, index) => (
                <div key={option.id} className="flex items-center space-x-3 group">
                  <span className="flex-shrink-0 w-6 h-6 bg-gray-100 text-gray-600 rounded-full flex items-center justify-center text-sm font-medium">
                    {index + 1}
                  </span>
                  <input
                    type="text"
                    value={option.text}
                    onChange={(e) => updateOptionText(option.id, e.target.value)}
                    className="flex-1 rounded-lg border border-gray-300 px-4 py-3 shadow-sm transition-all duration-200 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 hover:border-gray-400"
                    placeholder={`Option ${index + 1}`}
                    required
                    aria-label={`Option ${index + 1}`}
                  />
                  {options.length > MIN_OPTIONS && (
                    <button
                      type="button"
                      onClick={() => removeOption(option.id)}
                      className="flex-shrink-0 p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-50"
                      aria-label={`Remove option ${index + 1}`}
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  )}
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-500">
              Minimum {MIN_OPTIONS} options required. Add more to give people better choices.
            </p>
          </div>

          {/* Submit Button */}
          <div className="pt-6">
            <button
              type="submit"
              disabled={loading || !isFormValid}
              className="w-full rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 py-3 px-6 text-white font-semibold shadow-lg hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
              aria-describedby="submit-help"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Creating Poll...
                </span>
              ) : (
                'Create Poll'
              )}
            </button>
            <p id="submit-help" className="text-xs text-gray-500 mt-2 text-center">
              {!isFormValid ? 'Please fill in all required fields' : 'Your poll will be created and you can share it with others'}
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}