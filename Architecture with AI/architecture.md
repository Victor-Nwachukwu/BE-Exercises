# Polling App Architecture Design

## Next.js Project Structure with App Router

```
/app
  /api                           # API Route Handlers
    /polls                       # Poll-related API endpoints
      /route.js                  # GET, POST handlers for polls
      /[id]/route.js            # GET, PUT, DELETE handlers for specific poll
      /[id]/vote/route.js       # POST handler for voting
    /auth                        # Authentication API endpoints
      /route.js                  # Auth-related handlers
  /(auth)                        # Auth-related pages (grouped layout)
    /login/page.js              # Login page
    /signup/page.js             # Signup page
    /layout.js                  # Auth layout
  /(dashboard)                   # Dashboard pages (grouped layout)
    /page.js                    # Main dashboard page
    /polls                      # Poll management pages
      /page.js                  # List all polls
      /create/page.js           # Create new poll
      /[id]/page.js             # View specific poll
      /[id]/edit/page.js        # Edit specific poll
      /[id]/results/page.js     # View poll results
    /layout.js                  # Dashboard layout
  /polls                         # Public poll pages
    /[id]/page.js               # Public poll view
    /[id]/vote/page.js          # Voting page
    /[id]/results/page.js       # Public results page
  /qr                            # QR code related pages
    /[id]/page.js               # QR code landing page
  /layout.js                     # Root layout
  /page.js                       # Home page
/components                      # Reusable components
  /ui                            # UI components
    /Button.jsx
    /Card.jsx
    /Input.jsx
  /polls                         # Poll-specific components
    /PollForm.jsx
    /PollCard.jsx
    /VoteForm.jsx
    /ResultsChart.jsx
  /auth                          # Auth components
    /LoginForm.jsx
    /SignupForm.jsx
  /layout                        # Layout components
    /Header.jsx
    /Footer.jsx
    /Sidebar.jsx
/lib                             # Utility functions and shared code
  /supabase                      # Supabase client and utilities
    /client.js                   # Supabase client initialization
    /auth.js                     # Auth-related functions
    /polls.js                    # Poll-related database functions
  /utils                         # Utility functions
    /date.js                     # Date formatting utilities
    /qr.js                       # QR code generation utilities
/middleware.js                   # Next.js middleware for auth protection
/public                          # Static assets
```

### Key Architectural Decisions:

1. **App Router**: Using Next.js 13+ App Router for improved routing, layouts, and server components.

2. **Route Groups**: Implementing route groups (parentheses notation) to organize related pages without affecting URL structure.

3. **Server Components**: Leveraging React Server Components for improved performance and reduced client-side JavaScript.

4. **API Route Handlers**: Using the new route.js convention for API endpoints.

5. **Middleware**: Implementing middleware for authentication and route protection.

## Supabase Database Schema

```sql
-- Users table (managed by Supabase Auth)
-- Contains user authentication information

-- Polls table
CREATE TABLE polls (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  created_by UUID REFERENCES auth.users(id) NOT NULL,
  is_public BOOLEAN DEFAULT true,
  allow_multiple_votes BOOLEAN DEFAULT false,
  require_authentication BOOLEAN DEFAULT false,
  start_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  end_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  deleted_at TIMESTAMP WITH TIME ZONE
);

-- Poll options table
CREATE TABLE poll_options (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  poll_id UUID REFERENCES polls(id) ON DELETE CASCADE NOT NULL,
  text TEXT NOT NULL,
  position INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Votes table
CREATE TABLE votes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  poll_id UUID REFERENCES polls(id) ON DELETE CASCADE NOT NULL,
  option_id UUID REFERENCES poll_options(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id),
  anonymous_user_id TEXT,
  ip_address TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS Policies
-- Enable Row Level Security
ALTER TABLE polls ENABLE ROW LEVEL SECURITY;
ALTER TABLE poll_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE votes ENABLE ROW LEVEL SECURITY;

-- Polls policies
-- 1. Anyone can view public polls
CREATE POLICY "Anyone can view public polls" ON polls
  FOR SELECT USING (is_public = true AND deleted_at IS NULL);

-- 2. Authenticated users can view their own polls
CREATE POLICY "Users can view own polls" ON polls
  FOR SELECT USING (created_by = auth.uid() AND deleted_at IS NULL);

-- 3. Authenticated users can create polls
CREATE POLICY "Users can create polls" ON polls
  FOR INSERT WITH CHECK (created_by = auth.uid());

-- 4. Users can update their own polls
CREATE POLICY "Users can update own polls" ON polls
  FOR UPDATE USING (created_by = auth.uid() AND deleted_at IS NULL);

-- 5. Users can delete their own polls (soft delete)
CREATE POLICY "Users can delete own polls" ON polls
  FOR UPDATE USING (created_by = auth.uid() AND deleted_at IS NULL)
  WITH CHECK (created_by = auth.uid() AND deleted_at IS NOT NULL);

-- Poll options policies
-- 1. Anyone can view options for public polls
CREATE POLICY "Anyone can view options for public polls" ON poll_options
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM polls
      WHERE polls.id = poll_options.poll_id
      AND polls.is_public = true
      AND polls.deleted_at IS NULL
    )
  );

-- 2. Users can view options for their own polls
CREATE POLICY "Users can view options for own polls" ON poll_options
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM polls
      WHERE polls.id = poll_options.poll_id
      AND polls.created_by = auth.uid()
      AND polls.deleted_at IS NULL
    )
  );

-- 3. Users can create options for their own polls
CREATE POLICY "Users can create options for own polls" ON poll_options
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM polls
      WHERE polls.id = poll_options.poll_id
      AND polls.created_by = auth.uid()
      AND polls.deleted_at IS NULL
    )
  );

-- 4. Users can update options for their own polls
CREATE POLICY "Users can update options for own polls" ON poll_options
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM polls
      WHERE polls.id = poll_options.poll_id
      AND polls.created_by = auth.uid()
      AND polls.deleted_at IS NULL
    )
  );

-- 5. Users can delete options for their own polls
CREATE POLICY "Users can delete options for own polls" ON poll_options
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM polls
      WHERE polls.id = poll_options.poll_id
      AND polls.created_by = auth.uid()
      AND polls.deleted_at IS NULL
    )
  );

-- Votes policies
-- 1. Anyone can view votes for public polls
CREATE POLICY "Anyone can view votes for public polls" ON votes
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM polls
      WHERE polls.id = votes.poll_id
      AND polls.is_public = true
      AND polls.deleted_at IS NULL
    )
  );

-- 2. Users can view votes for their own polls
CREATE POLICY "Users can view votes for own polls" ON votes
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM polls
      WHERE polls.id = votes.poll_id
      AND polls.created_by = auth.uid()
      AND polls.deleted_at IS NULL
    )
  );

-- 3. Anyone can vote on public polls that don't require authentication
CREATE POLICY "Anyone can vote on public polls" ON votes
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM polls
      WHERE polls.id = votes.poll_id
      AND polls.is_public = true
      AND polls.require_authentication = false
      AND polls.deleted_at IS NULL
      AND (polls.end_date IS NULL OR polls.end_date > NOW())
    )
  );

-- 4. Authenticated users can vote on polls that require authentication
CREATE POLICY "Authenticated users can vote on polls" ON votes
  FOR INSERT WITH CHECK (
    auth.uid() IS NOT NULL AND
    votes.user_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM polls
      WHERE polls.id = votes.poll_id
      AND polls.deleted_at IS NULL
      AND (polls.end_date IS NULL OR polls.end_date > NOW())
    )
  );

-- Functions and Triggers
-- Function to prevent duplicate votes
CREATE OR REPLACE FUNCTION check_duplicate_vote()
RETURNS TRIGGER AS $$
BEGIN
  -- Check if poll allows multiple votes
  IF EXISTS (
    SELECT 1 FROM polls
    WHERE id = NEW.poll_id
    AND allow_multiple_votes = false
  ) THEN
    -- Check for existing vote by this user or anonymous user
    IF NEW.user_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM votes
      WHERE poll_id = NEW.poll_id
      AND user_id = NEW.user_id
    ) THEN
      RAISE EXCEPTION 'User has already voted on this poll';
    END IF;
    
    IF NEW.anonymous_user_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM votes
      WHERE poll_id = NEW.poll_id
      AND anonymous_user_id = NEW.anonymous_user_id
    ) THEN
      RAISE EXCEPTION 'Anonymous user has already voted on this poll';
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to prevent duplicate votes
CREATE TRIGGER prevent_duplicate_votes
BEFORE INSERT ON votes
FOR EACH ROW
EXECUTE FUNCTION check_duplicate_vote();

-- Function to update timestamps
CREATE OR REPLACE FUNCTION update_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers to update timestamps
CREATE TRIGGER update_polls_timestamp
BEFORE UPDATE ON polls
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER update_poll_options_timestamp
BEFORE UPDATE ON poll_options
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();
```

## Authentication Flow with Supabase

1. **Authentication Methods**:
   - Email/Password
   - OAuth providers (Google, GitHub, etc.)
   - Magic link (passwordless)

2. **Authentication Flow**:
   - User signs up/logs in via Supabase Auth
   - JWT token stored in cookies with HttpOnly flag
   - Server-side validation using middleware
   - Client-side auth state management with Supabase Auth Helpers

3. **Implementation**:

```javascript
// lib/supabase/client.js - Browser client
import { createBrowserClient } from '@supabase/ssr'

export const createClient = () => {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )
}

// lib/supabase/server.js - Server client
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export const createClient = () => {
  const cookieStore = cookies()
  
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        get(name) {
          return cookieStore.get(name)?.value
        },
        set(name, value, options) {
          cookieStore.set({ name, value, ...options })
        },
        remove(name, options) {
          cookieStore.set({ name, value: '', ...options })
        },
      },
    }
  )
}

// middleware.js - Auth protection
import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs'
import { NextResponse } from 'next/server'

export async function middleware(req) {
  const res = NextResponse.next()
  const supabase = createMiddlewareClient({ req, res })
  
  const {
    data: { session },
  } = await supabase.auth.getSession()

  // Protected routes pattern
  const protectedRoutes = ['/dashboard']
  const isProtectedRoute = protectedRoutes.some(route => 
    req.nextUrl.pathname.startsWith(route)
  )

  // Redirect if accessing protected route without auth
  if (isProtectedRoute && !session) {
    const redirectUrl = new URL('/login', req.url)
    redirectUrl.searchParams.set('redirectTo', req.nextUrl.pathname)
    return NextResponse.redirect(redirectUrl)
  }

  // Redirect if accessing auth pages while logged in
  if (session && (req.nextUrl.pathname === '/login' || req.nextUrl.pathname === '/signup')) {
    return NextResponse.redirect(new URL('/dashboard', req.url))
  }

  return res
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
```

## Real-time Updates Implementation

1. **Supabase Realtime**:
   - Leverage Supabase's Realtime feature to subscribe to database changes
   - Use Postgres triggers and publications to broadcast changes

2. **Implementation**:

```javascript
// lib/supabase/realtime.js
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export function useRealtimePoll(pollId) {
  const [poll, setPoll] = useState(null)
  const [options, setOptions] = useState([])
  const [votes, setVotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  
  useEffect(() => {
    const supabase = createClient()
    
    // Initial data fetch
    const fetchData = async () => {
      try {
        setLoading(true)
        
        // Fetch poll data
        const { data: pollData, error: pollError } = await supabase
          .from('polls')
          .select('*')
          .eq('id', pollId)
          .single()
          
        if (pollError) throw pollError
        setPoll(pollData)
        
        // Fetch poll options
        const { data: optionsData, error: optionsError } = await supabase
          .from('poll_options')
          .select('*')
          .eq('poll_id', pollId)
          .order('position', { ascending: true })
          
        if (optionsError) throw optionsError
        setOptions(optionsData)
        
        // Fetch votes
        const { data: votesData, error: votesError } = await supabase
          .from('votes')
          .select('*')
          .eq('poll_id', pollId)
          
        if (votesError) throw votesError
        setVotes(votesData)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    
    fetchData()
    
    // Set up realtime subscriptions
    const pollSubscription = supabase
      .channel('poll-changes')
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'polls',
        filter: `id=eq.${pollId}`,
      }, (payload) => {
        setPoll(payload.new)
      })
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'poll_options',
        filter: `poll_id=eq.${pollId}`,
      }, async () => {
        // Refetch all options to get the correct order
        const { data } = await supabase
          .from('poll_options')
          .select('*')
          .eq('poll_id', pollId)
          .order('position', { ascending: true })
          
        if (data) setOptions(data)
      })
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'votes',
        filter: `poll_id=eq.${pollId}`,
      }, (payload) => {
        setVotes(current => [...current, payload.new])
      })
      .subscribe()
    
    return () => {
      supabase.removeChannel(pollSubscription)
    }
  }, [pollId])
  
  return { poll, options, votes, loading, error }
}
```

## QR Code Generation and Scanning

1. **QR Code Generation**:
   - Use `qrcode` library for generating QR codes on the server
   - Generate QR codes that link to poll voting pages

2. **Implementation**:

```javascript
// lib/utils/qr.js
import QRCode from 'qrcode'

export async function generatePollQRCode(pollId, baseUrl = process.env.NEXT_PUBLIC_BASE_URL) {
  try {
    // Create the poll URL
    const pollUrl = `${baseUrl}/polls/${pollId}/vote`
    
    // Generate QR code as data URL
    const qrDataUrl = await QRCode.toDataURL(pollUrl, {
      width: 300,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#ffffff',
      },
    })
    
    return { qrDataUrl, pollUrl }
  } catch (error) {
    console.error('Error generating QR code:', error)
    throw new Error('Failed to generate QR code')
  }
}

// app/api/polls/[id]/qr/route.js
import { generatePollQRCode } from '@/lib/utils/qr'
import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request, { params }) {
  const { id } = params
  const supabase = createClient()
  
  try {
    // Verify poll exists and user has access
    const { data: poll, error } = await supabase
      .from('polls')
      .select('*')
      .eq('id', id)
      .single()
      
    if (error || !poll) {
      return NextResponse.json(
        { error: 'Poll not found or access denied' },
        { status: 404 }
      )
    }
    
    // Generate QR code
    const { qrDataUrl, pollUrl } = await generatePollQRCode(id)
    
    return NextResponse.json({ qrDataUrl, pollUrl })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to generate QR code' },
      { status: 500 }
    )
  }
}
```

3. **QR Code Scanning**:
   - Use `react-qr-reader` for client-side QR code scanning
   - Implement a scanner component for mobile devices

```javascript
// components/polls/QRScanner.jsx
'use client'

import { useState } from 'react'
import { QrReader } from 'react-qr-reader'
import { useRouter } from 'next/navigation'

export default function QRScanner() {
  const [error, setError] = useState(null)
  const router = useRouter()
  
  const handleScan = (result) => {
    if (result) {
      // Extract poll ID from URL and navigate
      const url = result.text
      if (url.includes('/polls/') && url.includes('/vote')) {
        router.push(url)
      } else {
        setError('Invalid QR code. Not a valid poll link.')
      }
    }
  }
  
  const handleError = (err) => {
    console.error(err)
    setError('Error accessing camera. Please check permissions.')
  }
  
  return (
    <div className="qr-scanner-container">
      <h2>Scan Poll QR Code</h2>
      
      {error && (
        <div className="error-message">{error}</div>
      )}
      
      <QrReader
        constraints={{ facingMode: 'environment' }}
        onResult={handleScan}
        onError={handleError}
        className="qr-reader"
      />
      
      <p>Position the QR code within the frame to scan</p>
    </div>
  )
}
```

## Recommended Libraries and Tools

1. **Frontend**:
   - **UI Framework**: Tailwind CSS with shadcn/ui components
   - **Form Handling**: React Hook Form with Zod validation
   - **Data Visualization**: Recharts or Chart.js for poll results
   - **QR Code**: qrcode (generation) and react-qr-reader (scanning)
   - **Date/Time**: date-fns for date manipulation
   - **State Management**: React Context API with Supabase for most state, Zustand for complex UI state

2. **Backend/Database**:
   - **Database**: Supabase (PostgreSQL)
   - **Authentication**: Supabase Auth
   - **Realtime**: Supabase Realtime
   - **Storage**: Supabase Storage (for user avatars, etc.)
   - **Serverless Functions**: Vercel Edge Functions or Supabase Edge Functions

3. **Development Tools**:
   - **TypeScript**: For type safety
   - **ESLint/Prettier**: Code quality and formatting
   - **Husky/lint-staged**: Pre-commit hooks
   - **Vitest/React Testing Library**: Testing
   - **Storybook**: Component development and documentation

4. **Deployment**:
   - **Hosting**: Vercel
   - **CI/CD**: Vercel CI/CD pipeline
   - **Monitoring**: Vercel Analytics and Sentry

## Overall System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Client Browser                           │
└───────────────────────────────┬─────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                           Vercel Edge                           │
│                                                                 │
│  ┌─────────────────────┐      ┌──────────────────────────────┐  │
│  │   Next.js App Router│      │      Middleware              │  │
│  │                     │      │  (Auth, Rate Limiting)       │  │
│  └──────────┬──────────┘      └─────────────┬────────────────┘  │
│             │                               │                    │
│  ┌──────────▼──────────┐      ┌─────────────▼────────────────┐  │
│  │  Server Components  │      │      Route Handlers          │  │
│  │                     │◄────►│      (API Endpoints)         │  │
│  └──────────┬──────────┘      └─────────────┬────────────────┘  │
│             │                               │                    │
│  ┌──────────▼──────────┐                   │                    │
│  │  Client Components  │                   │                    │
│  │                     │◄──────────────────┘                    │
│  └─────────────────────┘                                        │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                          Supabase                               │
│                                                                 │
│  ┌─────────────────────┐      ┌──────────────────────────────┐  │
│  │   Authentication    │      │      PostgreSQL Database     │  │
│  │                     │      │                              │  │
│  └──────────┬──────────┘      └─────────────┬────────────────┘  │
│             │                               │                    │
│             │              ┌────────────────▼────────────────┐  │
│             └──────────────►      Row Level Security         │  │
│                            │      (Access Control)           │  │
│                            └─────────────┬────────────────┬──┘  │
│                                          │                │     │
│  ┌────────────────────────┐  ┌───────────▼──────┐ ┌──────▼───┐  │
│  │      Storage           │  │   Realtime      │ │ Functions │  │
│  │  (User Avatars, etc.)  │  │  (Live Updates) │ │ (Triggers)│  │
│  └────────────────────────┘  └────────────────┘ └──────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

## Security Considerations

1. **Authentication**:
   - Use Supabase Auth with secure cookie handling
   - Implement proper session management
   - Use HttpOnly cookies for JWT storage

2. **Authorization**:
   - Implement Row Level Security (RLS) in Supabase
   - Define granular access policies
   - Validate permissions on both client and server

3. **Data Validation**:
   - Use Zod for schema validation
   - Implement server-side validation in API routes
   - Sanitize user inputs

4. **Rate Limiting**:
   - Implement rate limiting for API endpoints
   - Prevent abuse of voting system

5. **CSRF Protection**:
   - Implement CSRF tokens for sensitive operations

6. **Secure Headers**:
   - Set appropriate security headers using Next.js middleware

## Scalability Considerations

1. **Database Indexing**:
   - Add indexes to frequently queried columns
   - Optimize query performance

2. **Caching**:
   - Implement caching for poll results
   - Use Vercel's edge caching

3. **Pagination**:
   - Implement pagination for lists of polls
   - Use cursor-based pagination for efficiency

4. **Optimistic UI Updates**:
   - Implement optimistic updates for better UX
   - Combine with Supabase Realtime for live updates

5. **Code Splitting**:
   - Use Next.js dynamic imports
   - Optimize bundle size

6. **Image Optimization**:
   - Use Next.js Image component
   - Optimize assets

7. **Serverless Functions**:
   - Keep functions small and focused
   - Optimize cold start times

## Deployment Strategy

1. **Environment Setup**:
   - Development, Staging, and Production environments
   - Environment-specific Supabase projects

2. **CI/CD Pipeline**:
   - Automated testing
   - Preview deployments
   - Production deployments with rollback capability

3. **Monitoring and Analytics**:
   - Vercel Analytics
   - Sentry for error tracking
   - Custom analytics for poll engagement

4. **Backup Strategy**:
   - Regular database backups
   - Point-in-time recovery

## Conclusion

This architecture provides a solid foundation for building a scalable, secure, and feature-rich polling application using Next.js, Supabase, and Vercel. The design leverages the strengths of each technology while ensuring good separation of concerns, maintainability, and performance.

The use of Next.js App Router with Server Components allows for optimal rendering strategies, while Supabase provides a powerful backend with built-in authentication, real-time capabilities, and robust security features. Deploying on Vercel ensures high availability and performance with minimal operational overhead.

By following this architecture, you can build a polling application that is not only functional but also scalable, secure, and maintainable as the user base and feature set grow over time.