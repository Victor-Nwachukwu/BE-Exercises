# Next.js Polling Application

A full-stack polling application built with Next.js, Supabase, and Tailwind CSS. Create polls, share them with QR codes, and watch results update in real-time.

## Features

- User authentication with Supabase Auth
- Create custom polls with multiple options
- Real-time vote updates
- QR code generation for easy sharing
- Responsive design with Tailwind CSS
- Server-side rendering with Next.js App Router

## Tech Stack

- **Frontend**: Next.js 14 with App Router, React, Tailwind CSS
- **Backend**: Next.js API Routes, Supabase
- **Database**: PostgreSQL (via Supabase)
- **Authentication**: Supabase Auth
- **Deployment**: Vercel

## Getting Started

### Prerequisites

- Node.js 18.17 or later
- npm or yarn
- Supabase account

### Setup

1. Install dependencies

```bash
npm install
```

2. Set up environment variables

Copy the `.env.local.example` file to `.env.local` and fill in your Supabase credentials:

```bash
cp .env.local.example .env.local
```

Update the `.env.local` file with your Supabase URL and anon key from your Supabase project settings.

3. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the application.

## Supabase Setup

Create the following tables in your Supabase project:

- `polls` - Stores poll information
  - `id` (uuid, primary key)
  - `title` (text, not null)
  - `description` (text)
  - `user_id` (uuid, not null, references auth.users)
  - `created_at` (timestamp with time zone, default: now())

- `poll_options` - Stores poll options
  - `id` (uuid, primary key)
  - `poll_id` (uuid, not null, references polls)
  - `text` (text, not null)
  - `position` (integer, not null)
  - `created_at` (timestamp with time zone, default: now())

- `votes` - Stores user votes
  - `id` (uuid, primary key)
  - `poll_id` (uuid, not null, references polls)
  - `option_id` (uuid, not null, references poll_options)
  - `user_id` (uuid, not null, references auth.users)
  - `created_at` (timestamp with time zone, default: now())

Set up Row Level Security (RLS) policies for your tables to ensure proper data access control.

## Deployment

The application can be easily deployed to Vercel:

1. Push your code to a Git repository
2. Import the project in Vercel
3. Set the environment variables in the Vercel dashboard
4. Deploy
